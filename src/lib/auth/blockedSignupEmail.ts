import { supabase } from '@/integrations/supabase/client';

export const BLOCKED_SIGNUP_EMAIL_MESSAGE =
  'Temporary or disposable email addresses can’t be used. Please sign up with your regular email.';

/**
 * True when the email belongs to a blocked (temporary / throwaway) email
 * service. The database refuses these sign-ups regardless; this only lets the
 * form explain why. A failed check never blocks a legitimate sign-up.
 */
export const isBlockedSignupEmail = (email: string): Promise<boolean> =>
  Promise.resolve()
    .then(() => supabase.rpc('is_blocked_signup_email', { p_email: email.trim() }))
    .then(({ data, error }) => !error && data === true)
    .catch(() => false);
