// @vitest-environment node
import { webcrypto } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { verifyTwilioSignature } from '../../../supabase/functions/_shared/twilioSignature';
vi.stubGlobal('crypto', webcrypto);

async function signature(token: string, url: string, params: Record<string, string>) {
  const data = url + Object.keys(params).sort().map((key) => key + params[key]).join('');
  const key = await webcrypto.subtle.importKey('raw', new TextEncoder().encode(token), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const bytes = await webcrypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return Buffer.from(bytes).toString('base64');
}

describe('Twilio webhook authentication', () => {
  const token = 'fixture-only-token';
  const url = 'https://example.test/functions/v1/twilio-status-callback';
  const params = { MessageSid: 'SM' + 'a'.repeat(32), MessageStatus: 'delivered' };

  it('accepts the exact signed public callback URL', async () => {
    expect(await verifyTwilioSignature(token, url, params, await signature(token, url, params))).toBe(true);
  });

  it('rejects a signature for a different URL or changed delivery status', async () => {
    const signed = await signature(token, url, params);
    expect(await verifyTwilioSignature(token, 'https://internal.test/callback', params, signed)).toBe(false);
    expect(await verifyTwilioSignature(token, url, { ...params, MessageStatus: 'failed' }, signed)).toBe(false);
  });

  it('fails closed without a token or provider signature', async () => {
    expect(await verifyTwilioSignature('', url, params, 'anything')).toBe(false);
    expect(await verifyTwilioSignature(token, url, params, '')).toBe(false);
  });
});
