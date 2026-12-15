export const OPEN_DIRECT_CALL_STATUSES = ['ringing', 'accepted', 'active'] as const;
export const TERMINAL_DIRECT_CALL_STATUSES = ['declined', 'missed', 'cancelled', 'ended', 'failed'] as const;

export type DirectCallStatus =
  | typeof OPEN_DIRECT_CALL_STATUSES[number]
  | typeof TERMINAL_DIRECT_CALL_STATUSES[number];

export type DirectCallParticipant = {
  id: string;
  caller_id: string;
  callee_id: string;
  status: DirectCallStatus;
  ringing_expires_at: string;
  expires_at: string;
};

export function isDirectCallParticipant(call: Pick<DirectCallParticipant, 'caller_id' | 'callee_id'>, userId: string) {
  return call.caller_id === userId || call.callee_id === userId;
}

export function directCallExpiry(call: Pick<DirectCallParticipant, 'status' | 'ringing_expires_at' | 'expires_at'>, now = new Date()) {
  if (call.status === 'ringing' && now.getTime() >= Date.parse(call.ringing_expires_at)) return 'missed' as const;
  if (OPEN_DIRECT_CALL_STATUSES.includes(call.status as typeof OPEN_DIRECT_CALL_STATUSES[number])
    && now.getTime() >= Date.parse(call.expires_at)) return 'expired' as const;
  return null;
}

export function canAcceptDirectCall(call: DirectCallParticipant, userId: string, now = new Date()) {
  return call.callee_id === userId && call.status === 'ringing' && !directCallExpiry(call, now);
}

export function canJoinDirectCall(call: DirectCallParticipant, userId: string, now = new Date()) {
  return isDirectCallParticipant(call, userId)
    && (call.status === 'accepted' || call.status === 'active')
    && !directCallExpiry(call, now);
}

export function canEndDirectCall(call: DirectCallParticipant, userId: string) {
  if (!isDirectCallParticipant(call, userId)) return false;
  if (call.status === 'ringing') return call.caller_id === userId || call.callee_id === userId;
  return call.status === 'accepted' || call.status === 'active';
}
