import { describe, expect, it } from 'vitest';
import {
  canAcceptDirectCall,
  canEndDirectCall,
  canJoinDirectCall,
  directCallExpiry,
  isDirectCallParticipant,
} from '../../../supabase/functions/conversation-video-call/directCallState';

const now = new Date('2026-12-15T22:00:00.000Z');
const call = {
  id: 'call-1',
  caller_id: 'buyer',
  callee_id: 'seller',
  status: 'ringing' as const,
  ringing_expires_at: '2026-12-15T22:01:00.000Z',
  expires_at: '2026-12-15T23:00:00.000Z',
};

describe('direct conversation call rules', () => {
  it('allows only the two conversation participants', () => {
    expect(isDirectCallParticipant(call, 'buyer')).toBe(true);
    expect(isDirectCallParticipant(call, 'seller')).toBe(true);
    expect(isDirectCallParticipant(call, 'someone-else')).toBe(false);
  });

  it('allows only the recipient to answer a ringing call', () => {
    expect(canAcceptDirectCall(call, 'seller', now)).toBe(true);
    expect(canAcceptDirectCall(call, 'buyer', now)).toBe(false);
    expect(canAcceptDirectCall({ ...call, status: 'accepted' }, 'seller', now)).toBe(false);
  });

  it('turns an unanswered call into a missed call at the ringing deadline', () => {
    expect(directCallExpiry(call, new Date('2026-12-15T22:00:59.000Z'))).toBeNull();
    expect(directCallExpiry(call, new Date('2026-12-15T22:01:00.000Z'))).toBe('missed');
    expect(canAcceptDirectCall(call, 'seller', new Date('2026-12-15T22:01:00.000Z'))).toBe(false);
  });

  it('lets either participant join only after the call is accepted', () => {
    expect(canJoinDirectCall(call, 'buyer', now)).toBe(false);
    expect(canJoinDirectCall({ ...call, status: 'accepted' }, 'buyer', now)).toBe(true);
    expect(canJoinDirectCall({ ...call, status: 'active' }, 'seller', now)).toBe(true);
    expect(canJoinDirectCall({ ...call, status: 'accepted' }, 'someone-else', now)).toBe(false);
  });

  it('expires accepted and active rooms at the room deadline', () => {
    const accepted = { ...call, status: 'accepted' as const };
    expect(directCallExpiry(accepted, new Date('2026-12-15T23:00:00.000Z'))).toBe('expired');
    expect(canJoinDirectCall(accepted, 'buyer', new Date('2026-12-15T23:00:00.000Z'))).toBe(false);
  });

  it('lets participants cancel or end, but never an outsider', () => {
    expect(canEndDirectCall(call, 'buyer')).toBe(true);
    expect(canEndDirectCall(call, 'seller')).toBe(true);
    expect(canEndDirectCall(call, 'someone-else')).toBe(false);
    expect(canEndDirectCall({ ...call, status: 'ended' }, 'buyer')).toBe(false);
  });
});
