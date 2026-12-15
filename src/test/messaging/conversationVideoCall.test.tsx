// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ConversationVideoCall from '@/components/messaging/ConversationVideoCall';
import type { ConversationVideoCall } from '@/lib/messaging/directCall';

const mocks = vi.hoisted(() => ({
  invoke: vi.fn(),
  maybeSingle: vi.fn(),
  removeChannel: vi.fn(),
  user: { id: 'me' },
}));

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: mocks.user }) }));
vi.mock('@daily-co/daily-js', () => ({ default: { createFrame: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    functions: { invoke: mocks.invoke },
    from: () => {
      const query = {
        select: () => query,
        eq: () => query,
        order: () => query,
        limit: () => query,
        maybeSingle: mocks.maybeSingle,
      };
      return query;
    },
    channel: () => {
      const channel = { on: () => channel, subscribe: () => channel };
      return channel;
    },
    removeChannel: mocks.removeChannel,
  },
}));

const baseCall: ConversationVideoCall = {
  id: '11111111-1111-4111-8111-111111111111',
  conversation_id: '22222222-2222-4222-8222-222222222222',
  caller_id: 'me', callee_id: 'other', provider: 'daily', status: 'ringing',
  room_name: 'cv-call', room_url: 'https://video.example.invalid/cv-call',
  ringing_expires_at: '2026-12-15T23:00:00.000Z', expires_at: '2026-12-16T00:00:00.000Z',
  accepted_at: null, caller_joined_at: null, callee_joined_at: null,
  ended_at: null, ended_by: null, end_reason: null,
  created_at: '2026-12-15T22:00:00.000Z', updated_at: '2026-12-15T22:00:00.000Z',
};

function show() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ConversationVideoCall conversationId={baseCall.conversation_id} otherPartyName="Maya" />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
  mocks.invoke.mockReset();
  mocks.maybeSingle.mockClear();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('conversation video calling', () => {
  it('starts a call from the conversation and lets the caller cancel', async () => {
    mocks.invoke.mockImplementation(async (_name, { body }) => {
      if (body.action === 'start') return { data: { call: baseCall }, error: null };
      if (body.action === 'cancel') return { data: { call: { ...baseCall, status: 'cancelled' } }, error: null };
      throw new Error(`Unexpected action ${body.action}`);
    });
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Start video call with Maya' }));
    expect(await screen.findByText('Calling Maya…')).toBeTruthy();
    expect(screen.getByText('Only the two people in this conversation can join · Not recorded')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel call' }));
    await waitFor(() => expect(screen.queryByText('Calling Maya…')).toBeNull());
    expect(mocks.invoke).toHaveBeenCalledWith('conversation-video-call', {
      body: { action: 'cancel', call_id: baseCall.id },
    });
  });

  it('opens an incoming invitation and lets the recipient decline', async () => {
    const incoming = { ...baseCall, caller_id: 'other', callee_id: 'me' };
    mocks.maybeSingle.mockResolvedValue({ data: incoming, error: null });
    mocks.invoke.mockResolvedValue({ data: { call: { ...incoming, status: 'declined' } }, error: null });
    show();
    expect(await screen.findByText('Maya is calling you')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    await waitFor(() => expect(screen.queryByText('Maya is calling you')).toBeNull());
    expect(mocks.invoke).toHaveBeenCalledWith('conversation-video-call', {
      body: { action: 'decline', call_id: baseCall.id },
    });
  });

  it('lets the recipient answer and opens the private room with a recoverable join state', async () => {
    const incoming = { ...baseCall, caller_id: 'other', callee_id: 'me' };
    mocks.maybeSingle.mockResolvedValue({ data: incoming, error: null });
    mocks.invoke.mockImplementation(async (_name, { body }) => {
      if (body.action === 'accept') {
        return { data: { call: { ...incoming, status: 'accepted', accepted_at: '2026-12-15T22:01:00.000Z' } }, error: null };
      }
      if (body.action === 'join') return new Promise(() => {});
      throw new Error(`Unexpected action ${body.action}`);
    });
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Answer' }));
    expect(await screen.findByText('Opening your private call')).toBeTruthy();
    expect(mocks.invoke).toHaveBeenCalledWith('conversation-video-call', {
      body: { action: 'accept', call_id: baseCall.id },
    });
    expect(mocks.invoke).toHaveBeenCalledWith('conversation-video-call', {
      body: { action: 'join', call_id: baseCall.id },
    });
  });
});
