import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createHmac, randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { main, httpServer, receiver } from './server.mjs';

const secret = randomBytes(32).toString('hex');
const order = { project: 'demo', invoice: 'inv-1', reference: 'mug-1' };
const invoice = { id: order.invoice, project_id: order.project, reference: order.reference, sandbox: true, status: 'paid' };
const event = {
  schema_version: 'v1', event_type: 'payment.confirmed', event_id: 'event-1', mode: 'test',
  service: 'payments', sandbox: true, project_id: order.project, payment: { direction: 'in', simulated: true },
  invoice: { id: order.invoice, reference: order.reference }
};
function sign(patch = {}, age = 0) {
  const raw = Buffer.from(JSON.stringify({ ...event, ...patch }, null, 2));
  const timestamp = String(Math.floor(Date.now() / 1000) - age);
  const signature = createHmac('sha256', secret).update(timestamp + '.').update(raw).digest('hex');
  return [raw, { 'x-timestamp': timestamp, 'x-signature': signature, 'x-event-id': patch.event_id ?? event.event_id }];
}

function setup(t, getInvoice, path = ':memory:') {
  const db = new DatabaseSync(path);
  t.after(() => db.close());
  const receive = receiver({ api: { getInvoice }, db, secret, order });
  return { receive, count: () => db.prepare('SELECT count(*) AS n FROM sandbox_credits').get().n };
}

async function serve(t, receive) {
  const server = httpServer(receive);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.close(); server.closeAllConnections(); });
  return (body, headers, path = '/webhook') => fetch('http://127.0.0.1:' + server.address().port + path,
    { method: 'POST', headers, body });
}

test('HTTP uses exact signed bytes, validates age and headers, and bounds the body', async t => {
  let reads = 0;
  const { receive, count } = setup(t, async id => {
    reads++;
    assert.equal(id, order.invoice);
    return invoice;
  });
  const post = await serve(t, receive);
  const [raw, headers] = sign();
  assert.equal((await post(raw, headers, '/bad')).status, 404);
  assert.equal((await post(Buffer.alloc(65537), headers)).status, 413);
  assert.equal((await post(raw + ' ', headers)).status, 401);
  assert.equal((await post(raw, { ...headers, 'x-event-id': 'wrong' })).status, 401);
  assert.equal((await post(raw, { ...headers, 'x-event-type': 'payment.pending' })).status, 401);
  assert.equal((await post(...sign({}, 301))).status, 401);
  assert.equal((await post(...sign({}, -400))).status, 401);
  assert.equal(reads, 0);
  assert.equal(count(), 0);
  assert.equal(await (await post(raw, headers)).text(), 'credited');
  assert.equal(await (await post(raw, headers)).text(), 'duplicate');
  assert.equal(count(), 1);
  assert.equal(reads, 1);
});

test('signed but unrelated, Live, outgoing or unconfirmed events do not reach the API', async t => {
  const { receive, count } = setup(t, async () => assert.fail('unexpected lookup'));
  for (const patch of [{ mode: 'live' }, { sandbox: false }, { service: 'monitoring' }, { project_id: 'other' },
    { event_type: 'payment.pending' }, { event_type: 'payment.rolled_back' }, { invoice: { id: 'other', reference: order.reference } },
    { invoice: { id: order.invoice, reference: 'wrong' } }, { payment: { direction: 'out', simulated: true } },
    { payment: { direction: 'in', simulated: false } }, { invoice: null }]) {
    assert.deepEqual(await receive(...sign(patch)), [204, '']);
  }
  assert.equal(count(), 0);
});

test('a server-side invoice mismatch or unresolved status never credits the order', async t => {
  let current;
  const { receive, count } = setup(t, async () => current);
  for (const patch of [{ id: 'other' }, { reference: 'wrong' }, { project_id: 'other' }, { sandbox: false }]) {
    current = { ...invoice, ...patch };
    assert.deepEqual(await receive(...sign()), [409, 'mismatch']);
  }
  for (const patch of [{ status: 'pending' }, { status: 'partial' }, { status: 'late' }, { needs_decision: true }]) {
    current = { ...invoice, ...patch };
    assert.deepEqual(await receive(...sign()), [200, 'review']);
  }
  assert.equal(count(), 0);
});

test('temporary API errors return 503 without leaking data, retry is safe', async t => {
  let failed = true;
  const { receive, count } = setup(t, async () => {
    if (failed) throw new Error('private data');
    return invoice;
  });
  const post = await serve(t, receive);
  const response = await post(...sign());
  assert.equal(response.status, 503);
  assert.equal(await response.text(), 'retry');
  assert.equal(count(), 0);
  failed = false;
  assert.equal(await (await post(...sign())).text(), 'credited');
  assert.equal(count(), 1);
});

test('concurrent events and another connection to the same file share one credit', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'order-'));
  try {
    const path = join(dir, 'orders.sqlite');
    const db = new DatabaseSync(path);
    const api = { getInvoice: async () => invoice };
    try {
      const receive = receiver({ api, db, secret, order });
      const replies = await Promise.all([receive(...sign()), receive(...sign({ event_id: 'event-2' }))]);
      assert.deepEqual(replies.map(x => x[1]).sort(), ['credited', 'duplicate']);
    } finally {
      db.close();
    }
    const next = new DatabaseSync(path);
    try {
      const receive = receiver({ api, db: next, secret, order });
      assert.deepEqual(await receive(...sign()), [200, 'duplicate']);
      assert.equal(next.prepare('SELECT count(*) AS n FROM sandbox_credits').get().n, 1);
    } finally {
      next.close();
    }
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('offline demo ignores credentials and rejects Live keys before fetching', async t => {
  let touched = false;
  t.mock.method(globalThis, 'fetch', async () => { touched = true; throw new Error('unexpected request'); });
  const env = { CRYPTANIO_API_KEY: 'ck_live_' + 'fixture' };
  await main([], env);
  await assert.rejects(main(['--sandbox'], env), /Sandbox settings/);
  await assert.rejects(main(['--live'], env), /Expected/);
  assert.equal(touched, false);
});
