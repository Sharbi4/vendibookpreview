import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { relayReplyKey, replyTextOnly, ingestRelayReply } from './relayInbox.ts';

const KEY = '7e1efe89-b88b-4397-98a8-2b5745cec90d';

Deno.test('reads the private reply key only from a conversation reply address', () => {
  assertEquals(relayReplyKey([`relay-${KEY}@updates.vendibook.com`]), KEY);
  assertEquals(relayReplyKey([`Vendibook <RELAY-${KEY}@updates.vendibook.com>`]), KEY);
  assertEquals(relayReplyKey(['support@updates.vendibook.com']), null);
  assertEquals(relayReplyKey([`relay-${KEY}@example.com`]), null);
});

Deno.test('keeps the reply and drops the quoted earlier email', () => {
  assertEquals(replyTextOnly('It has already been sold. Thank you!\n\nOn Thursday, December 17, 2026, Vendibook Concierge <\nhello@updates.vendibook.com> wrote:\n\n> Jeff sent you a message\n> more'), 'It has already been sold. Thank you!');
  assertEquals(replyTextOnly('Is the fryer gas?\n\nThank you,\n\nBen\n\nLe sam. 5 déc. 2026, 8 h 29 p.m., Vendibook Concierge <\nhello@updates.vendibook.com> a écrit :\n\n> Adam E. sent you a message'), 'Is the fryer gas?\n\nThank you,\n\nBen');
  assertEquals(replyTextOnly('Yes we still have it.\n\n\n\n-----Original Message-----\nFrom: x'), 'Yes we still have it.');
  assertEquals(replyTextOnly('On Monday I can show it.'), 'On Monday I can show it.');
  assertEquals(replyTextOnly('> only quoted'), '');
});

function fakeDb(thread: Record<string, unknown> | null) {
  const calls: any[] = [];
  const db = {
    calls,
    from: (_table: string) => ({
      select: () => ({ or: () => ({ maybeSingle: async () => ({ data: thread, error: null }) }) }),
      update: (row: unknown) => ({ eq: () => ({ is: async () => { calls.push(['update', row]); return { error: null }; } }) }),
    }),
    rpc: async (name: string, args: any) => { calls.push([name, args]); return { data: 'message-1', error: null }; },
  };
  return db;
}

Deno.test('a seller email reply becomes the seller\'s next message, once per received email', async () => {
  const thread = { id: 'thread-1', host_id: 'host-1', closed_at: null, seller_reply_key: KEY, guest_reply_key: 'other' };
  const email = { id: '25f34ca7-61fe-4f68-8fe8-e3d24bcf1e34', to: [`relay-${KEY}@updates.vendibook.com`], text: 'Sold, sorry.\n\n> quoted' };
  const first = fakeDb(thread); const second = fakeDb(thread);
  assertEquals(await ingestRelayReply(first, email), { status: 'delivered', messageId: 'message-1' });
  await ingestRelayReply(second, email);
  const [, args] = first.calls[0];
  assertEquals([args.p_role, args.p_actor, args.p_body], ['seller', 'host-1', 'Sold, sorry.']);
  assertEquals(args.p_request, second.calls[0][1].p_request);
});

Deno.test('a guest email reply is saved as the guest; closed or unknown conversations are not delivered', async () => {
  const email = { id: 'e986b40c-e307-4e4a-bf6c-fdf2b37a259c', to: [`relay-${KEY}@updates.vendibook.com`], text: 'Maybe a virtual call?' };
  const open = fakeDb({ id: 't', host_id: 'h', closed_at: null, seller_reply_key: 'other', guest_reply_key: KEY });
  await ingestRelayReply(open, email);
  assertEquals([open.calls[0][1].p_role, open.calls[0][1].p_actor], ['guest', null]);
  assertEquals(await ingestRelayReply(fakeDb({ id: 't', host_id: 'h', closed_at: '2026-01-01', seller_reply_key: KEY, guest_reply_key: 'o' }), email), { status: 'undeliverable', reason: 'conversation_closed' });
  assertEquals(await ingestRelayReply(fakeDb(null), email), { status: 'undeliverable', reason: 'unknown_conversation' });
});
