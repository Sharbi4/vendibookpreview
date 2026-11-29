export const COMMUNITY_LIMITS = { posts: 30, commentsPerPost: 10, postCharacters: 2000, commentCharacters: 1000, requestCharacters: 12000, readsPerMinute: 30, writesPerMinute: 3, writesPerDay: 20 } as const;
export type CommunityInput = { action: 'feed' | 'join' | 'post' | 'comment'; sort: 'recent' | 'trending'; body?: string; postId?: string };
export class CommunityError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
export function validateCommunityInput(raw: unknown): CommunityInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new CommunityError(400, 'invalid_input', 'Provide a community action.');
  const b = raw as Record<string, unknown>;
  if (Object.keys(b).some(key => !['action', 'sort', 'body', 'postId'].includes(key))) throw new CommunityError(400, 'invalid_input', 'Unexpected community field.');
  if (!['feed', 'join', 'post', 'comment'].includes(String(b.action))) throw new CommunityError(400, 'invalid_action', 'Choose feed, join, post or comment.');
  const action = b.action as CommunityInput['action'];
  const sort = b.sort ?? 'recent';
  if (sort !== 'recent' && sort !== 'trending') throw new CommunityError(400, 'invalid_sort', 'Choose recent or trending.');
  if (action === 'feed' || action === 'join') {
    if (b.body !== undefined || b.postId !== undefined) throw new CommunityError(400, 'invalid_input', 'This action does not accept content.');
    return { action, sort };
  }
  const body = typeof b.body === 'string' ? b.body.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g, '').trim() : '';
  const max = action === 'post' ? COMMUNITY_LIMITS.postCharacters : COMMUNITY_LIMITS.commentCharacters;
  if (!body || body.length > max || /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(body)) throw new CommunityError(400, 'invalid_body', `Enter 1–${max} characters.`);
  if (action === 'post') {
    if (b.postId !== undefined) throw new CommunityError(400, 'invalid_input', 'A new post does not accept postId.');
    return { action, sort, body };
  }
  if (typeof b.postId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.postId)) throw new CommunityError(400, 'invalid_post', 'Choose a valid post.');
  return { action, sort, body, postId: b.postId };
}