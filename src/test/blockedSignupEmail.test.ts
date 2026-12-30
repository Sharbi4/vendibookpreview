import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc } }));

import { isBlockedSignupEmail } from '@/lib/auth/blockedSignupEmail';

describe('isBlockedSignupEmail', () => {
  beforeEach(() => { mocks.rpc.mockReset(); });

  it('refuses an email the backend lists as a throwaway service', async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    expect(await isBlockedSignupEmail(' test142vendibook@mail.tm ')).toBe(true);
    expect(mocks.rpc).toHaveBeenCalledWith('is_blocked_signup_email', { p_email: 'test142vendibook@mail.tm' });
  });

  it('lets a regular email through', async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    expect(await isBlockedSignupEmail('real@gmail.com')).toBe(false);
  });

  it('never blocks a sign-up because the check itself failed', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: 'network' } });
    expect(await isBlockedSignupEmail('real@gmail.com')).toBe(false);
    mocks.rpc.mockImplementation(() => Promise.reject(new Error('offline')));
    expect(await isBlockedSignupEmail('real@gmail.com')).toBe(false);
  });
});
