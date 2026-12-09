import { assertEquals } from 'jsr:@std/assert@1';
import { autoRelayEligible } from '../_shared/managedRelayPolicy.ts';

Deno.test('clean listing question is relayed automatically', () => {
  assertEquals(autoRelayEligible('Hi! Is the trailer still available? Is the price negotiable?'), true);
});
Deno.test('phone number or email waits for review', () => {
  assertEquals(autoRelayEligible('Call me at 928-651-5213'), false);
  assertEquals(autoRelayEligible('email me at leah@gmail.com'), false);
});
Deno.test('off-platform payment or links wait for review', () => {
  assertEquals(autoRelayEligible('I can pay by Zelle today'), false);
  assertEquals(autoRelayEligible('See photos at www.example.com'), false);
});
Deno.test('empty message is never relayed', () => {
  assertEquals(autoRelayEligible('   '), false);
});
