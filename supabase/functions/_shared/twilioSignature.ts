/** Verify a Twilio form webhook without ever logging its credentials or payload. */
async function hmacSha1Base64(key: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(key),
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(message));
  let binary = '';
  for (const byte of new Uint8Array(sig)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export async function verifyTwilioSignature(
  authToken: string,
  url: string,
  params: Record<string, string>,
  headerSignature: string,
): Promise<boolean> {
  if (!authToken || !headerSignature) return false;
  const data = url + Object.keys(params).sort().map((key) => key + params[key]).join('');
  const expected = await hmacSha1Base64(authToken, data);
  if (expected.length !== headerSignature.length) return false;
  let difference = 0;
  for (let i = 0; i < expected.length; i += 1) difference |= expected.charCodeAt(i) ^ headerSignature.charCodeAt(i);
  return difference === 0;
}
