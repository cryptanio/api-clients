import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { Cryptanio } from '../../clients/node/cryptanio.mjs';
import { main, makeBot, pollOnce } from './bot.mjs';

const order = { project: 'demo', reference: 'mug-1', chain: 'ethereum', amount: '0.01' };
const bill = { id: 'b1', project_id: 'demo', reference: order.reference, sandbox: true, status: 'pending' };

test('SDK posts one fixed order and checks status after simulation on loopback', async t => {
  const calls = [];
  let invoice = { ...bill };
  const server = createServer(async (req, res) => {
    let body = '';
    for await (const part of req) body += part;
    calls.push([req.method, req.url, body && JSON.parse(body), req.headers['idempotency-key']]);
    if (req.url === '/v1/simulate') invoice.status = 'paid';
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(req.url === '/v1/simulate' ? { invoice_status: 'paid' } : invoice));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.close(); server.closeAllConnections(); });
  const api = new Cryptanio('fixture', { baseUrl: 'http://127.0.0.1:' + server.address().port });
  const reply = makeBot(api, order.project, order.reference);
  assert.match(await reply('/simulate'), /first/);
  assert.equal(await reply('/invoice 0.0001'), null);
  assert.match(await reply('/invoice'), /pending/);
  assert.match(await reply('/simulate'), /paid/);
  assert.match(await reply('/simulate'), /paid/);
  assert.match(await reply('/status'), /paid/);
  assert.deepEqual(calls.filter(row => row[0] === 'POST').map(row => row.slice(1, 3)), [
    ['/v1/invoices', order],
    ['/v1/simulate', { invoice_id: 'b1', event_type: 'payment.confirmed' }]
  ]);
  assert.equal(calls.at(-1)[1], '/v1/invoices/b1');
  assert.notEqual(calls[0][3], calls[2][3]);
});

test('lost response and restart reuse the exact request and key', async () => {
  const writes = [];
  const api = { createInvoice: async (body, key) => {
    writes.push({ body, key });
    if (writes.length === 1) throw new Error('lost');
    return bill;
  } };
  const boot = () => makeBot(api, 'demo', 'mug-1');
  await assert.rejects(boot()('/invoice'), /lost/);
  await boot()('/invoice');
  assert.match(writes[0].key, /^[a-f0-9]{64}$/);
  assert.deepEqual(writes[0], writes[1]);
});

test('a mismatched or Live invoice cannot be simulated or disclosed', async () => {
  for (const patch of [{ sandbox: false }, { reference: 'different' }, { project_id: 'other' },
    { id: 'other' }, { status: 'sensitive-value' }]) {
    let simulated = false;
    const api = { createInvoice: async () => bill, getInvoice: async () => ({ ...bill, ...patch }),
      simulate: async () => { simulated = true; } };
    const reply = makeBot(api, 'demo', 'mug-1');
    await reply('/invoice');
    await assert.rejects(reply('/simulate'), /Unexpected invoice/);
    assert.equal(simulated, false);
  }
});

test('only fresh commands from the selected person in their private chat reach the bot', async () => {
  const message = { from: { id: 42, is_bot: false }, chat: { id: 42, type: 'private' }, text: '/invoice', date: 101 };
  const variants = [{ from: { id: 18, is_bot: false } }, { chat: { id: 27, type: 'private' } },
    { chat: { type: 'group', id: 42 } }, { sender_chat: {} }, { from: { id: 42, is_bot: true } },
    { date: 21 }, { via_bot: {} }, { forward_origin: {} }, {}];
  const updates = variants.map((patch, index) => ({ update_id: index + 100, message: { ...message, ...patch } }));
  updates.push(updates.at(-1));
  const calls = [];
  const call = async (method, params) => {
    calls.push({ method, params });
    return method === 'getUpdates' ? updates : true;
  };
  let replied = 0;
  const offset = await pollOnce(call, async cmd => { replied++; return cmd; }, 42, 100, 100);
  assert.equal(offset, 109);
  assert.equal(replied, 1);
  assert.equal(calls[0].params.offset, 100);
  assert.deepEqual(calls.slice(1), [{ method: 'sendMessage', params: { chat_id: 42, text: '/invoice', protect_content: true } }]);
});

test('no flags run offline even with credentials, all other unsafe modes fail before a request', async t => {
  let touched = false;
  t.mock.method(globalThis, 'fetch', async () => { touched = true; throw new Error('unexpected network'); });
  const env = { CRYPTANIO_API_KEY: 'ck_live_' + 'fixture', CRYPTANIO_PROJECT_ID: 'demo', CRYPTANIO_ORDER_REF: 'mug-1' };
  await main([], env);
  await assert.rejects(main(['--sandbox'], env), /Sandbox key/);
  await assert.rejects(main(['--telegram'], env), /Use --sandbox/);
  await assert.rejects(main(['--sandbox', '--telegram'], { ...env, CRYPTANIO_API_KEY: 'ck_test_' + 'fixture' }), /Telegram settings/);
  assert.equal(touched, false);
});

test('real adapter wiring uses only the selected chat, no tokens in messages and no Telegram if Sandbox is absent', async t => {
  const env = {
    CRYPTANIO_API_KEY: 'ck_test_' + 'fixture', CRYPTANIO_PROJECT_ID: 'demo', CRYPTANIO_ORDER_REF: 'mug-1',
    TELEGRAM_USER_ID: '42', TELEGRAM_BOT_TOKEN: '42:' + 'x'.repeat(22)
  };
  let enabled = false;
  let sends = 0;
  const calls = [];
  // Intercept all requests here. The second poll stops this test run.
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    const message = { chat: { id: 42, type: 'private' }, from: { id: 42, is_bot: false },
      date: Math.floor(Date.now() / 1000), text: '/invoice' };
    const method = new URL(url).pathname.split('/').at(-1);
    calls.push(method);
    if (method === 'health') {
      assert.equal(opts.headers.Authorization, undefined);
      return Response.json({ status: 'ok', capabilities: enabled ? ['sandbox_v1'] : [] });
    }
    if (method === 'invoices') {
      assert.deepEqual(JSON.parse(opts.body), order);
      return Response.json({ ...bill, address: 'hidden', checkout_url: 'hidden', payment_uri: 'hidden' });
    }
    assert.equal(new URL(url).origin, 'https://api.telegram.org');
    assert.equal(opts.redirect, 'error');
    const payload = JSON.parse(opts.body);
    if (method === 'getUpdates') {
      if (payload.offset === 78) throw new Error('end test');
      assert.equal(payload.offset, 0);
      return Response.json({ ok: true, result: [{ update_id: 77, message }] });
    }
    assert.equal(method, 'sendMessage');
    assert.equal(payload.chat_id, 42);
    assert.match(payload.text, /pending/);
    assert.doesNotMatch(payload.text, /hidden|ck_test_|xxxx/);
    sends++;
    return Response.json({ ok: true, result: {} });
  });
  const run = () => main(['--sandbox', '--telegram'], env);
  await assert.rejects(run(), /Sandbox unavailable/);
  assert.deepEqual(calls, ['health']);
  enabled = true;
  await assert.rejects(run(), /end test/);
  assert.equal(sends, 1);
  assert.deepEqual(calls.slice(1), ['health', 'getUpdates', 'invoices', 'sendMessage', 'getUpdates']);
});
