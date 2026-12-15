import { describe, expect, it } from 'vitest';
import {
  canRejoinVideoCall,
  isIncomingVideoCall,
  isOpenVideoCall,
  isOutgoingVideoCall,
  type ConversationVideoCall,
} from '@/lib/messaging/directCall';

const call: ConversationVideoCall = {
  id: 'call-1', conversation_id: 'conversation-1', caller_id: 'buyer', callee_id: 'seller',
  provider: 'daily', status: 'ringing', room_name: 'cv-call-1', room_url: null,
  ringing_expires_at: '2026-12-15T22:01:00.000Z', expires_at: '2026-12-15T23:00:00.000Z',
  accepted_at: null, caller_joined_at: null, callee_joined_at: null,
  ended_at: null, ended_by: null, end_reason: null,
  created_at: '2026-12-15T22:00:00.000Z', updated_at: '2026-12-15T22:00:00.000Z',
};

describe('conversation video call presentation state', () => {
  it('shows an incoming invitation only to the recipient', () => {
    expect(isIncomingVideoCall(call, 'seller')).toBe(true);
    expect(isIncomingVideoCall(call, 'buyer')).toBe(false);
  });

  it('shows the outgoing calling state only to the caller', () => {
    expect(isOutgoingVideoCall(call, 'buyer')).toBe(true);
    expect(isOutgoingVideoCall(call, 'seller')).toBe(false);
  });

  it('offers rejoin to either participant after acceptance', () => {
    const active = { ...call, status: 'active' as const };
    expect(canRejoinVideoCall(active, 'buyer')).toBe(true);
    expect(canRejoinVideoCall(active, 'seller')).toBe(true);
    expect(canRejoinVideoCall(active, 'someone-else')).toBe(false);
  });

  it('does not treat a finished call as open', () => {
    expect(isOpenVideoCall({ ...call, status: 'ended' })).toBe(false);
    expect(canRejoinVideoCall({ ...call, status: 'declined' }, 'seller')).toBe(false);
  });
});
