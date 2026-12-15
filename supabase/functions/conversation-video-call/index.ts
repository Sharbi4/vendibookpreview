import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.25.76';
import { getVideoProvider, VideoProviderUnavailableError } from '../_shared/videoProvider.ts';
import { roomProfileFor } from '../_shared/videoMeetings.ts';
import { notifyUser } from '../_shared/notify.ts';
import {
  canAcceptDirectCall,
  canEndDirectCall,
  canJoinDirectCall,
  directCallExpiry,
  isDirectCallParticipant,
} from './directCallState.ts';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

const RequestSchema = z.object({
  action: z.enum(['start', 'accept', 'decline', 'cancel', 'join', 'end', 'refresh']),
  conversation_id: z.string().uuid().optional(),
  call_id: z.string().uuid().optional(),
}).superRefine((value, context) => {
  if (value.action === 'start' && !value.conversation_id) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['conversation_id'], message: 'Required when starting a call' });
  }
  if (value.action !== 'start' && !value.call_id) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['call_id'], message: 'Required for this call action' });
  }
});

const OPEN_STATUSES = ['ringing', 'accepted', 'active'];
const RINGING_MS = 60_000;
const ROOM_MS = 60 * 60_000;
const TOKEN_MS = 45 * 60_000;

function publicName(profile: { display_name?: string | null; business_name?: string | null; full_name?: string | null } | null) {
  return profile?.display_name || profile?.business_name || profile?.full_name || 'A Vendibook member';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  try {
    const parsed = RequestSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: 'invalid_request', details: parsed.error.flatten().fieldErrors }, 400);
    const input = parsed.data;

    const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) return json({ error: 'authentication_required', message: 'Please sign in to use video calling.' }, 401);

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } },
    );
    const { data: { user }, error: authError } = await admin.auth.getUser(token);
    if (authError || !user) return json({ error: 'authentication_required', message: 'Please sign in again.' }, 401);

    const conversationLink = (conversationId: string, callId: string) =>
      `/dashboard/messages/${conversationId}?call=${callId}`;

    const expireIfNeeded = async (call: any) => {
      const expiry = directCallExpiry(call);
      if (!expiry) return call;
      const missed = expiry === 'missed';
      const { data: updated } = await admin.from('conversation_video_calls')
        .update({
          status: missed ? 'missed' : 'ended',
          ended_at: new Date().toISOString(),
          end_reason: missed ? 'missed' : 'expired',
        })
        .eq('id', call.id)
        .eq('status', call.status)
        .select('*')
        .single();
      if (missed && updated) {
        await notifyUser(admin, {
          userId: call.caller_id,
          type: 'video_call_missed',
          title: 'No answer to your video call',
          message: 'Your call was not answered. You can call again from the conversation.',
          link: conversationLink(call.conversation_id, call.id),
          dedupeKey: `video-call-missed:${call.id}`,
        });
      }
      return updated || { ...call, status: missed ? 'missed' : 'ended' };
    };

    const loadCall = async (callId: string) => {
      const { data: call, error } = await admin.from('conversation_video_calls')
        .select('*').eq('id', callId).maybeSingle();
      if (error) throw error;
      if (!call || !isDirectCallParticipant(call, user.id)) return null;
      return expireIfNeeded(call);
    };

    const removeRoom = async (roomName: string) => {
      try { await getVideoProvider('daily').deleteRoom(roomName); } catch (error) {
        console.error('[conversation-video-call] room cleanup failed', error instanceof Error ? error.message : 'unknown');
      }
    };

    if (input.action === 'start') {
      const conversationId = input.conversation_id!;
      const { data: conversation, error: conversationError } = await admin.from('conversations')
        .select('id,host_id,shopper_id,listing:listings(title)')
        .eq('id', conversationId)
        .maybeSingle();
      if (conversationError) throw conversationError;
      if (!conversation || !isDirectCallParticipant({ caller_id: conversation.host_id, callee_id: conversation.shopper_id }, user.id)) {
        return json({ error: 'not_authorized', message: 'You can only call someone from your own conversation.' }, 403);
      }
      if (conversation.host_id === conversation.shopper_id) {
        return json({ error: 'invalid_conversation', message: 'This conversation cannot be called.' }, 409);
      }

      await admin.from('conversation_video_calls')
        .update({ status: 'missed', ended_at: new Date().toISOString(), end_reason: 'missed' })
        .eq('conversation_id', conversationId)
        .eq('status', 'ringing')
        .lt('ringing_expires_at', new Date().toISOString());
      await admin.from('conversation_video_calls')
        .update({ status: 'ended', ended_at: new Date().toISOString(), end_reason: 'expired' })
        .eq('conversation_id', conversationId)
        .in('status', ['accepted', 'active'])
        .lt('expires_at', new Date().toISOString());

      const { data: existing } = await admin.from('conversation_video_calls')
        .select('*')
        .eq('conversation_id', conversationId)
        .in('status', OPEN_STATUSES)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (existing) {
        if (existing.caller_id === user.id) return json({ call: existing, already_started: true });
        return json({ error: 'call_already_in_progress', message: 'There is already a video call in this conversation.', call: existing }, 409);
      }

      const callId = crypto.randomUUID();
      const now = new Date();
      const roomExpiry = new Date(now.getTime() + ROOM_MS);
      const calleeId = conversation.host_id === user.id ? conversation.shopper_id : conversation.host_id;
      const { data: inserted, error: insertError } = await admin.from('conversation_video_calls')
        .insert({
          id: callId,
          conversation_id: conversationId,
          caller_id: user.id,
          callee_id: calleeId,
          room_name: `cv-${callId}`,
          ringing_expires_at: new Date(now.getTime() + RINGING_MS).toISOString(),
          expires_at: roomExpiry.toISOString(),
        })
        .select('*')
        .single();

      if (insertError?.code === '23505') {
        const { data: concurrent } = await admin.from('conversation_video_calls')
          .select('*').eq('conversation_id', conversationId).in('status', OPEN_STATUSES)
          .order('created_at', { ascending: false }).limit(1).maybeSingle();
        if (concurrent?.caller_id === user.id) return json({ call: concurrent, already_started: true });
        return json({ error: 'call_already_in_progress', message: 'There is already a video call in this conversation.', call: concurrent }, 409);
      }
      if (insertError || !inserted) throw insertError || new Error('Call could not be saved.');

      try {
        const room = await getVideoProvider(inserted.provider).ensureRoom(
          inserted.id,
          roomProfileFor('direct_message'),
          new Date(now.getTime() - 60_000),
          roomExpiry,
        );
        const { data: saved, error: roomError } = await admin.from('conversation_video_calls')
          .update({ room_url: room.roomUrl })
          .eq('id', inserted.id)
          .select('*')
          .single();
        if (roomError || !saved) throw roomError || new Error('Room details could not be saved.');

        const { data: callerProfile } = await admin.from('profiles')
          .select('display_name,business_name,full_name').eq('id', user.id).maybeSingle();
        const listingTitle = (conversation as any).listing?.title || 'your conversation';
        await notifyUser(admin, {
          userId: calleeId,
          type: 'video_call_incoming',
          title: `${publicName(callerProfile)} is calling you`,
          message: `Incoming video call about ${listingTitle}. Open the conversation to answer.`,
          link: conversationLink(conversationId, inserted.id),
          dedupeKey: `video-call-incoming:${inserted.id}`,
        });
        return json({ call: saved });
      } catch (error) {
        await admin.from('conversation_video_calls')
          .update({ status: 'failed', ended_at: new Date().toISOString(), end_reason: 'provider_error' })
          .eq('id', inserted.id);
        if (error instanceof VideoProviderUnavailableError) {
          return json({ error: 'provider_unavailable', message: 'Video calling is temporarily unavailable. Please try again later.' }, 503);
        }
        throw error;
      }
    }

    const call = await loadCall(input.call_id!);
    if (!call) return json({ error: 'not_authorized', message: 'This call is not available.' }, 403);
    if (input.action === 'refresh') return json({ call });

    if (input.action === 'accept') {
      if (!canAcceptDirectCall(call, user.id)) {
        return json({ error: 'call_not_ringing', message: 'This call is no longer waiting to be answered.', call }, 409);
      }
      const { data: accepted, error } = await admin.from('conversation_video_calls')
        .update({ status: 'accepted', accepted_at: new Date().toISOString() })
        .eq('id', call.id)
        .eq('status', 'ringing')
        .select('*')
        .single();
      if (error || !accepted) return json({ error: 'call_not_ringing', message: 'This call was already answered or ended.' }, 409);
      await notifyUser(admin, {
        userId: call.caller_id,
        type: 'video_call_answered',
        title: 'Your video call was answered',
        message: 'Open the conversation to join the call.',
        link: conversationLink(call.conversation_id, call.id),
        dedupeKey: `video-call-answered:${call.id}`,
      });
      return json({ call: accepted });
    }

    if (input.action === 'decline') {
      if (call.callee_id !== user.id || call.status !== 'ringing') {
        return json({ error: 'call_not_ringing', message: 'This call is no longer waiting to be answered.', call }, 409);
      }
      const { data: declined, error } = await admin.from('conversation_video_calls')
        .update({ status: 'declined', ended_at: new Date().toISOString(), ended_by: user.id, end_reason: 'declined' })
        .eq('id', call.id).eq('status', 'ringing').select('*').single();
      if (error || !declined) return json({ error: 'call_not_ringing', message: 'This call was already answered or ended.' }, 409);
      await removeRoom(call.room_name);
      await notifyUser(admin, {
        userId: call.caller_id,
        type: 'video_call_declined',
        title: 'Video call declined',
        message: 'The call was declined. You can send a message or try again later.',
        link: conversationLink(call.conversation_id, call.id),
        dedupeKey: `video-call-declined:${call.id}`,
      });
      return json({ call: declined });
    }

    if (input.action === 'cancel') {
      if (call.caller_id !== user.id || call.status !== 'ringing') {
        return json({ error: 'call_not_ringing', message: 'This call can no longer be cancelled.', call }, 409);
      }
      const { data: cancelled, error } = await admin.from('conversation_video_calls')
        .update({ status: 'cancelled', ended_at: new Date().toISOString(), ended_by: user.id, end_reason: 'cancelled' })
        .eq('id', call.id).eq('status', 'ringing').select('*').single();
      if (error || !cancelled) return json({ error: 'call_not_ringing', message: 'This call was already answered or ended.' }, 409);
      await removeRoom(call.room_name);
      return json({ call: cancelled });
    }

    if (input.action === 'end') {
      if (!canEndDirectCall(call, user.id) || call.status === 'ringing') {
        return json({ error: 'call_not_active', message: 'This call is not active.', call }, 409);
      }
      const { data: ended, error } = await admin.from('conversation_video_calls')
        .update({ status: 'ended', ended_at: new Date().toISOString(), ended_by: user.id, end_reason: 'participant_ended' })
        .eq('id', call.id).in('status', ['accepted', 'active']).select('*').single();
      if (error || !ended) return json({ error: 'call_not_active', message: 'This call has already ended.' }, 409);
      await removeRoom(call.room_name);
      return json({ call: ended });
    }

    if (!canJoinDirectCall(call, user.id)) {
      return json({ error: 'call_not_joinable', message: 'Wait for the call to be answered before joining.', call }, 409);
    }

    const roomExpiry = new Date(call.expires_at);
    const provider = getVideoProvider(call.provider);
    const room = await provider.ensureRoom(
      call.id,
      roomProfileFor('direct_message'),
      new Date(Date.now() - 60_000),
      roomExpiry,
    );
    const { data: profile } = await admin.from('profiles')
      .select('display_name,business_name,full_name').eq('id', user.id).maybeSingle();
    const join = await provider.createMeetingToken(
      call.room_name,
      { id: user.id, name: publicName(profile) },
      roomProfileFor('direct_message'),
      {
        notBefore: new Date(Date.now() - 60_000),
        expiresAt: new Date(Math.min(roomExpiry.getTime(), Date.now() + TOKEN_MS)),
      },
    );
    return json({ ...join, call });
  } catch (error) {
    console.error('[conversation-video-call]', error instanceof Error ? error.message : 'request failed');
    return json({ error: 'video_unavailable', message: 'The video call could not be completed. Please try again.' }, 500);
  }
});
