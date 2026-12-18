import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FunctionsHttpError } from '@supabase/supabase-js';
import DailyIframe, { type DailyCall } from '@daily-co/daily-js';
import { Loader2, Phone, PhoneOff, Video, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  canRejoinVideoCall,
  isIncomingVideoCall,
  isOpenVideoCall,
  isOutgoingVideoCall,
  videoCallStatusCopy,
  type ConversationVideoCall,
} from '@/lib/messaging/directCall';
import { cn } from '@/lib/utils';

type CallAction = 'start' | 'accept' | 'decline' | 'cancel' | 'join' | 'end' | 'refresh';

type Props = {
  conversationId: string;
  otherPartyName: string;
};

async function readableError(error: unknown) {
  if (error instanceof FunctionsHttpError) {
    const body = await error.context.json().catch(() => null) as { message?: string; error?: string } | null;
    return body?.message || body?.error || 'The video call could not be completed. Please try again.';
  }
  if (error instanceof Error && error.message) return error.message;
  return 'The video call could not be completed. Please try again.';
}

function DailyCallRoom({
  call,
  otherPartyName,
  onLeave,
}: {
  call: ConversationVideoCall;
  otherPartyName: string;
  onLeave: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const frame = useRef<DailyCall | null>(null);
  const onLeaveRef = useRef(onLeave);
  const leaving = useRef(false);
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<'joining' | 'joined' | 'error'>('joining');
  const [error, setError] = useState('');
  onLeaveRef.current = onLeave;

  useEffect(() => {
    let cancelled = false;
    leaving.current = false;
    setPhase('joining');
    setError('');

    const connect = async () => {
      const { data, error: invokeError } = await supabase.functions.invoke('conversation-video-call', {
        body: { action: 'join' satisfies CallAction, call_id: call.id },
      });
      if (invokeError) throw new Error(await readableError(invokeError));
      if (!data?.token || !data?.roomUrl) throw new Error(data?.message || 'The private call room could not be opened.');
      if (cancelled || !container.current) return;

      const daily = DailyIframe.createFrame(container.current, {
        showLeaveButton: false,
        showFullscreenButton: true,
        iframeStyle: { width: '100%', height: '100%', border: '0', background: '#08080a' },
      });
      frame.current = daily;
      daily
        .on('joined-meeting', () => { if (!cancelled) setPhase('joined'); })
        .on('left-meeting', () => {
          if (!cancelled && !leaving.current) {
            leaving.current = true;
            onLeaveRef.current();
          }
        })
        .on('error', (event) => {
          if (cancelled) return;
          setError(event?.errorMsg || 'The video connection was interrupted. Please try again.');
          setPhase('error');
        });
      await daily.join({ url: data.roomUrl, token: data.token });
    };

    connect().catch(async (reason) => {
      if (cancelled) return;
      setError(await readableError(reason));
      setPhase('error');
    });

    return () => {
      cancelled = true;
      try { frame.current?.destroy(); } catch { /* Already closed by Daily. */ }
      frame.current = null;
    };
  }, [attempt, call.id]);

  const leave = async () => {
    if (leaving.current) return;
    leaving.current = true;
    try { await frame.current?.leave(); } catch { /* The server still ends access below. */ }
    try { frame.current?.destroy(); } catch { /* Already destroyed. */ }
    frame.current = null;
    onLeave();
  };

  return (
    <div className="relative min-h-0 flex-1 bg-[#08080a]">
      <div ref={container} className="absolute inset-0" aria-label={`Video call with ${otherPartyName}`} />
      {phase !== 'joined' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#08080a] px-6 text-center text-white">
          {phase === 'joining' ? (
            <>
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-white/5">
                <Loader2 className="h-7 w-7 animate-spin text-[#ff7a3d]" />
              </span>
              <h3 className="mt-5 text-xl font-semibold">Opening your private call</h3>
              <p className="mt-2 text-sm text-white/60">Allow camera and microphone access if your browser asks.</p>
            </>
          ) : (
            <>
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-white/5">
                <Video className="h-7 w-7 text-[#ff7a3d]" />
              </span>
              <h3 className="mt-5 text-xl font-semibold">We couldn’t open the call</h3>
              <p role="alert" className="mt-2 max-w-md text-sm leading-6 text-white/65">{error}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button variant="outline" onClick={onLeave} className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">Back to messages</Button>
                <Button onClick={() => setAttempt((value) => value + 1)} className="bg-[#e85d26] text-white hover:bg-[#f06c35]">Try again</Button>
              </div>
            </>
          )}
        </div>
      )}
      {phase === 'joined' && (
        <Button
          type="button"
          onClick={() => void leave()}
          className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-full bg-[#dc2626] px-6 text-white shadow-lg hover:bg-[#ef4444]"
        >
          <PhoneOff className="mr-2 h-4 w-4" /> End call
        </Button>
      )}
    </div>
  );
}

export default function ConversationVideoCall({ conversationId, otherPartyName }: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ['conversation-video-call', conversationId] as const;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [joinRequested, setJoinRequested] = useState(false);
  const [dismissedCallId, setDismissedCallId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [startingCall, setStartingCall] = useState(false);

  const callQuery = useQuery({
    queryKey,
    enabled: !!user && !!conversationId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conversation_video_calls')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return (data || null) as ConversationVideoCall | null;
    },
  });
  const call = callQuery.data;

  useEffect(() => {
    if (!conversationId) return;
    const channel = supabase
      .channel(`conversation-video-calls-${conversationId}-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'conversation_video_calls', filter: `conversation_id=eq.${conversationId}`,
      }, () => { void queryClient.invalidateQueries({ queryKey }); })
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'conversation_video_calls', filter: `conversation_id=eq.${conversationId}`,
      }, () => { void queryClient.invalidateQueries({ queryKey }); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversationId, queryClient]);

  const action = useMutation({
    mutationFn: async ({ action, callId }: { action: CallAction; callId?: string }) => {
      const { data, error } = await supabase.functions.invoke('conversation-video-call', {
        body: { action, ...(action === 'start' ? { conversation_id: conversationId } : { call_id: callId }) },
      });
      if (error) throw new Error(await readableError(error));
      if (data?.error) throw new Error(data.message || data.error);
      return data as { call: ConversationVideoCall };
    },
    onSuccess: (data) => {
      if (data?.call) queryClient.setQueryData(queryKey, data.call);
    },
  });

  const runAction = useCallback(async (name: CallAction, callId?: string) => {
    setActionError('');
    try {
      return await action.mutateAsync({ action: name, callId });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'The call could not be completed. Please try again.');
      return null;
    }
  }, [action.mutateAsync]);

  const start = async () => {
    if (call && isOpenVideoCall(call)) {
      setDialogOpen(true);
      if (canRejoinVideoCall(call, user?.id)) setJoinRequested(true);
      return;
    }
    setStartingCall(true);
    setDialogOpen(true);
    setJoinRequested(false);
    try {
      await runAction('start');
    } finally {
      setStartingCall(false);
    }
  };

  const accept = async () => {
    if (!call) return;
    setDialogOpen(true);
    setActionError('');
    const result = await runAction('accept', call.id);
    setJoinRequested(!!result);
  };

  const decline = async () => {
    if (!call) return;
    const result = await runAction('decline', call.id);
    if (result) {
      setDialogOpen(false);
      setJoinRequested(false);
    }
  };

  const cancel = async () => {
    if (!call || call.status !== 'ringing') {
      setDialogOpen(false);
      return;
    }
    const result = await runAction('cancel', call.id);
    if (result) {
      setDialogOpen(false);
      setJoinRequested(false);
    }
  };

  const end = useCallback(async () => {
    if (call && ['accepted', 'active'].includes(call.status)) await runAction('end', call.id);
    setDialogOpen(false);
    setJoinRequested(false);
  }, [call, runAction]);

  useEffect(() => {
    if (call && isIncomingVideoCall(call, user?.id) && dismissedCallId !== call.id) {
      setDialogOpen(true);
    }
    if (call && call.caller_id === user?.id && call.status === 'accepted' && dialogOpen) {
      setJoinRequested(true);
    }
    // The newest cached row can still be the previous finished call while
    // start is in flight. Do not let it dismiss the new invitation or error.
    if (call && !isOpenVideoCall(call) && !startingCall && !actionError) {
      setJoinRequested(false);
      if (call.status !== 'failed') setDialogOpen(false);
    }
  }, [call, dialogOpen, dismissedCallId, user?.id, startingCall, actionError]);

  useEffect(() => {
    if (!call || call.status !== 'ringing') return;
    const delay = Math.max(0, Date.parse(call.ringing_expires_at) - Date.now() + 250);
    const timer = window.setTimeout(() => { void runAction('refresh', call.id); }, delay);
    return () => window.clearTimeout(timer);
  }, [call?.id, call?.status, call?.ringing_expires_at, runAction]);

  const incoming = isIncomingVideoCall(call, user?.id);
  const outgoing = isOutgoingVideoCall(call, user?.id);
  const canRejoin = canRejoinVideoCall(call, user?.id);
  const buttonLabel = incoming ? 'Open incoming video call' : canRejoin ? 'Return to video call' : outgoing ? 'Open outgoing video call' : `Start video call with ${otherPartyName}`;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className={cn('h-10 w-10 shrink-0 rounded-full', (incoming || canRejoin) && 'border-[#e85d26] bg-[#fff3ec] text-[#b84720]')}
        onClick={() => void start()}
        disabled={action.isPending}
        aria-label={buttonLabel}
        title={buttonLabel}
      >
        {action.isPending && !call ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
      </Button>


      <Dialog open={dialogOpen} onOpenChange={(open) => {
        if (!open) {
          if (canRejoin) void end();
          else if (outgoing) void cancel();
          else {
            if (incoming && call) setDismissedCallId(call.id);
            setDialogOpen(false);
          }
        }
      }}>
        <DialogContent className="flex h-[min(760px,calc(100dvh-24px))] w-[calc(100%-24px)] max-w-5xl flex-col overflow-hidden rounded-2xl border-white/10 bg-[#08080a] p-0 text-white [&>button]:hidden">
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 border-b border-white/10 px-4 py-3 text-left sm:px-5">
            <div>
              <DialogTitle className="text-base text-white">Video call with {otherPartyName}</DialogTitle>
              <DialogDescription className="mt-0.5 text-xs text-white/55">Only the two people in this conversation can join · Not recorded</DialogDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                if (canRejoin) void end();
                else if (outgoing) void cancel();
                else {
                  if (incoming && call) setDismissedCallId(call.id);
                  setDialogOpen(false);
                }
              }}
              className="h-10 w-10 shrink-0 rounded-full text-white/70 hover:bg-white/10 hover:text-white"
              aria-label={canRejoin ? 'End video call' : outgoing ? 'Cancel video call' : 'Close video call'}
            >
              <X className="h-5 w-5" />
            </Button>
          </DialogHeader>

          {actionError && <p role="alert" className="border-b border-red-400/20 bg-red-400/10 px-5 py-2.5 text-sm text-red-100">{actionError}</p>}

          {call && joinRequested && canRejoin ? (
            <DailyCallRoom call={call} otherPartyName={otherPartyName} onLeave={() => void end()} />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <span className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-white/5">
                <Video className="h-8 w-8 text-[#ff8b52]" />
                {outgoing && <span className="absolute inset-0 animate-ping rounded-full border border-[#ff8b52]/30" aria-hidden="true" />}
              </span>
              <h3 className="mt-6 text-2xl font-semibold tracking-[-0.02em] text-white">
                {startingCall ? 'Starting your video call…' : incoming ? `${otherPartyName} is calling you` : outgoing ? `Calling ${otherPartyName}…` : call ? videoCallStatusCopy(call) : 'Starting your video call…'}
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-white/55">
                {incoming ? 'Answer to open your camera and microphone in a private, unrecorded video call.' : outgoing ? 'They’ll see your invitation in this conversation. You can wait here or cancel.' : 'Your private video room will open here.'}
              </p>
              {incoming && (
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Button type="button" variant="outline" onClick={() => void decline()} disabled={action.isPending} className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">Decline</Button>
                  <Button type="button" onClick={() => void accept()} disabled={action.isPending} className="bg-[#e85d26] text-white hover:bg-[#f06c35]">
                    {action.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Phone className="mr-2 h-4 w-4" />} Answer
                  </Button>
                </div>
              )}
              {outgoing && (
                <Button type="button" variant="outline" onClick={() => void cancel()} disabled={action.isPending} className="mt-7 border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
                  {action.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PhoneOff className="mr-2 h-4 w-4" />} Cancel call
                </Button>
              )}
              {!call && action.isPending && <Loader2 className="mt-6 h-5 w-5 animate-spin text-white/50" aria-label="Starting video call" />}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
