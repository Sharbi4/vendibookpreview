import { createClient } from 'npm:@supabase/supabase-js@2.119.2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2.119.2/cors';
import { createCommunityHandler } from './handler.ts';
import { CommunityError } from './validation.ts';

const url = Deno.env.get('SUPABASE_URL') || '';
const key = Deno.env.get('SUPABASE_ANON_KEY') || '';
function memberClient(req: Request) {
  return createClient(url, key, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } }, auth: { persistSession: false, autoRefreshToken: false } });
}
Deno.serve(createCommunityHandler({
  authenticate: async req => {
    const header = req.headers.get('Authorization');
    if (!header?.startsWith('Bearer ')) return false;
    const { data, error } = await memberClient(req).auth.getClaims(header.slice(7));
    return !error && !!data?.claims?.sub && data.claims.role === 'authenticated' && data.claims.is_anonymous !== true;
  },
  act: async (req, input) => {
    const { data, error } = await memberClient(req).rpc('owner_university_community_action', {
      p_action: input.action, p_sort: input.sort, p_body: input.body ?? null, p_post_id: input.postId ?? null,
    });
    if (error) {
      if (error.code === 'P0403') throw new CommunityError(403, 'identity_required', 'Verify your identity before posting or commenting.');
      if (error.code === '28000' || error.code === '42501') throw new CommunityError(403, 'community_access_denied', 'An active account and explicit community membership are required to write.');
      if (error.code === 'P0429') throw new CommunityError(429, 'community_limit', 'Community limit reached. Please try again later.');
      if (error.code === '22023') throw new CommunityError(400, 'invalid_input', 'Invalid content or unavailable post.');
      throw new CommunityError(503, 'community_unavailable', 'Community is temporarily unavailable. Please try again later.');
    }
    if (!data || typeof data.joined !== 'boolean' || !Array.isArray(data.posts)) throw new CommunityError(503, 'invalid_response', 'Community returned an incomplete response.');
    return data;
  },
}, corsHeaders));