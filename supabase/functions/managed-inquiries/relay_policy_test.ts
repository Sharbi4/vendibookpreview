import { assert, assertEquals } from 'jsr:@std/assert@1';
import { autoDeliveryText, relayEmailContent } from '../_shared/managedRelayPolicy.ts';

Deno.test('clean listing question is delivered unchanged', () => {
  const body = 'Hi! Is the trailer still available? Is the price negotiable?';
  assertEquals(autoDeliveryText(body), body);
});
Deno.test('phone numbers and email addresses are delivered exactly as written', () => {
  for (const body of ['Is it available? Call me at 928-651-5213', 'Is it available? email me at leah@gmail.com', 'Do you take Venmo or Zelle for the deposit?']) {
    assertEquals(autoDeliveryText(body), body);
  }
});
Deno.test('a message with an outside link is still delivered, with only the link hidden', () => {
  const link = autoDeliveryText('See photos at www.example.com today, or text 928-651-5213');
  assert(link.startsWith('See photos at'));
  assert(!link.includes('example.com'));
  assert(link.includes('928-651-5213'));
});
Deno.test('every delivered email reminds both sides that paying through Vendibook is protected', () => {
  const email = relayEmailContent('seller', 'Leah M.', 'Is it available?', 'thread', 'key');
  assert(email.text.includes('Your transaction is protected when you pay through Vendibook.'));
  assert(email.props.footnote.includes('Your transaction is protected when you pay through Vendibook.'));
});
