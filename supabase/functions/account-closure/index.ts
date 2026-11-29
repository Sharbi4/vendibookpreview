import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { invokeTransactionalEmail } from '../_shared/invokeTransactionalEmail.ts';
import { sendGuardedSms } from '../_shared/smsGuard.ts';
import { createClosureHandler } from './handler.ts';

const url = Deno.env.get('SUPABASE_URL') || '';
const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '', { auth: { persistSession: false, autoRefreshToken: false } });
Deno.serve(createClosureHandler({
  admin,
  verifyCode: (email, token) => createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } }).auth.verifyOtp({ email, token, type: 'email' }),
  userClient: authorization => createClient(url, anonKey, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false, autoRefreshToken: false } }),
  sendEmail: invokeTransactionalEmail,
  sendSms: sendGuardedSms,
  cors: corsHeaders,
}));