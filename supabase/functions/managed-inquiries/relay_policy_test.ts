import { assert, assertEquals } from 'jsr:@std/assert@1';
import { autoDeliveryText } from '../_shared/managedRelayPolicy.ts';

Deno.test('clean listing question is delivered unchanged', () => {
  const body = 'Hi! Is the trailer still available? Is the price negotiable?';
  assertEquals(autoDeliveryText(body), body);
});
Deno.test('a message with a phone number or email is still delivered, with the contact hidden', () => {
  const phone = autoDeliveryText('Is it available? Call me at 928-651-5213');
  assert(phone.startsWith('Is it available?'));
  assert(!phone.includes('928-651-5213'));
  const email = autoDeliveryText('Is it available? email me at leah@gmail.com');
  assert(email.startsWith('Is it available?'));
  assert(!email.includes('leah@gmail.com'));
});
Deno.test('a message with an outside link is still delivered, with the link hidden', () => {
  const link = autoDeliveryText('See photos at www.example.com today');
  assert(link.startsWith('See photos at'));
  assert(!link.includes('example.com'));
});
