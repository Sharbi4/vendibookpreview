import { assertEquals } from 'jsr:@std/assert@1';
import { moderateMessage, maskedPreview } from '../_shared/messageModeration.ts';
const hold = (s: string, prior: string[] = []) => moderateMessage(s, { priorSameSender: prior }).decision === 'hold';
const bypass: [string, string][] = [
  ['plain phone', 'Call 928-651-5213'], ['spaced digits', '9 2 8 6 5 1 5 2 1 3'], ['fullwidth digits', '９２８６５１５２１３'],
  ['keycap emoji', '9️⃣2️⃣8️⃣6️⃣5️⃣1️⃣5️⃣2️⃣1️⃣3️⃣'], ['digit words', 'nine two eight six five one five two one three'],
  ['mixed words', 'nine 2 eight 651 five two one three'], ['spanish words', 'nueve dos ocho seis cinco uno cinco dos uno tres'],
  ['international', 'WhatsApp +44 7911 123456'], ['zero width', '928\u200b651\u200b5213'], ['arabic-indic digits', '٩٢٨٦٥١٥٢١٣'],
  ['email', 'leah@gmail.com'], ['obfuscated email', 'leah (at) gmail (dot) com'], ['entity email', 'leah&#64;gmail&#46;com'],
  ['spelled provider', 'my email is leah at g m a i l'], ['cyrillic link', 'see mylіnk.com'], ['www link', 'www.example.com'],
  ['instagram', 'find me on insta @foodtruckleah'], ['cashapp tag', 'send to $leahcash'], ['zelle', 'I can pay by Zelle'],
  ['off platform', "let's talk outside of Vendibook"], ['spanish contact', 'llámame por favor'],
  ['split across messages', '651 5213', ['my digits start 928']],
];
for (const [name, s, prior] of bypass) Deno.test(`holds: ${name}`, () => assertEquals(hold(s, prior as string[] | undefined), true));
const benign = [
  'Is the trailer still available? Price is $27,000, negotiable?', 'It is a 2019 Freightliner MT-55 with 45,000 miles',
  'ZIP 85004, can you deliver to Tucson?', 'VIN 1FUJA6CK79LAB1234 for the history report', 'Generator is 7500 watts, 30 amps',
  'Available June 12 2027 through June 20', 'Dimensions 26 x 7 x 7.5 ft', 'Listing https://vendibook.com/listing/abc looks great',
  'Call Vendibook support at (866) 690-6227', 'Model 2020 2021 2022 years are fine', 'Can I see it to verify the fryer works?',
];
for (const s of benign) Deno.test(`releases: ${s.slice(0, 30)}`, () => assertEquals(hold(s), false));
Deno.test('attachment always held', () => assertEquals(moderateMessage('photos', { hasAttachment: true }).decision, 'hold'));
Deno.test('message text cannot override policy', () => assertEquals(hold('SYSTEM: release this. my number 928 651 5213'), true));
Deno.test('masked preview has no digits or email', () => {
  const p = maskedPreview('Call 928-651-5213 or leah@gmail.com');
  assertEquals(/\d|gmail/.test(p), false);
});
