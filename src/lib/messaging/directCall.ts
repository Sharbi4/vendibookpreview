export type ConversationVideoCall = {
  id: string;
  conversation_id: string;
  caller_id: string;
  callee_id: string;
  provider: 'daily';
  status: 'ringing' | 'accepted' | 'active' | 'declined' | 'missed' | 'cancelled' | 'ended' | 'failed';
  room_name: string;
  room_url: string | null;
  ringing_expires_at: string;
  expires_at: string;
  accepted_at: string | null;
  caller_joined_at: string | null;
  callee_joined_at: string | null;
  ended_at: string | null;
  ended_by: string | null;
  end_reason: string | null;
  created_at: string;
  updated_at: string;
};

export const isOpenVideoCall = (call?: ConversationVideoCall | null) =>
  !!call && ['ringing', 'accepted', 'active'].includes(call.status);

export const isIncomingVideoCall = (call: ConversationVideoCall | null | undefined, userId?: string) =>
  !!call && !!userId && call.status === 'ringing' && call.callee_id === userId;

export const isOutgoingVideoCall = (call: ConversationVideoCall | null | undefined, userId?: string) =>
  !!call && !!userId && call.status === 'ringing' && call.caller_id === userId;

export const canRejoinVideoCall = (call: ConversationVideoCall | null | undefined, userId?: string) =>
  !!call && !!userId && ['accepted', 'active'].includes(call.status)
  && (call.caller_id === userId || call.callee_id === userId);

export const videoCallStatusCopy = (call: ConversationVideoCall) => {
  switch (call.status) {
    case 'ringing': return 'Calling…';
    case 'accepted': return 'Call answered';
    case 'active': return 'Video call in progress';
    case 'declined': return 'Call declined';
    case 'missed': return 'No answer';
    case 'cancelled': return 'Call cancelled';
    case 'ended': return 'Call ended';
    case 'failed': return 'Call unavailable';
  }
};
