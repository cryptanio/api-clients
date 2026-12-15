import assert from 'node:assert/strict';
import test from 'node:test';
import { sandbox } from './sandbox.mjs';

const key = 'ck_test_' + 'example';
const id = '90071992547409931234';
const transaction = 'simulated_90071992547409931235';
const env = {
  CRYPTANIO_API_KEY: key, CRYPTANIO_PROJECT_ID: '1024', CRYPTANIO_INVOICE_ID: id,
  CRYPTANIO_CHAIN: 'ethereum', CRYPTANIO_AMOUNT: '0.000000000000000001',
  CRYPTANIO_TRANSACTION_ID: transaction, CRYPTANIO_BASE_URL: 'https://example.org',
};
const health = { status: 'ok', capabilities: ['sandbox_v1'] };
const invoice = { sandbox: true, id, status: 'pending', address: 'private', checkout_url: 'private' };
const create = 'new_invoice_0000001';
const pending = 'new_payment_0000001';
const confirmed = 'confirm_payment_001';

// Replace fetch before creating a client. All requests pass through the real SDK, none leave Node.
function fixture(t, replies) {
  const calls = [];
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  globalThis.fetch = async (url, request) => {
    const { method, headers, body } = request;
    calls.push({ url, method, auth: headers.Authorization, token: headers['Idempotency-Key'],
      body: body ? JSON.parse(body) : undefined });
    return new Response(JSON.stringify(replies.shift()), { headers: { 'Content-Type': 'application/json' } });
  };
  return calls;
}

function run(action, token, overrides) {
  return sandbox([action], { ...env, CRYPTANIO_IDEMPOTENCY_KEY: token, ...overrides });
}

test('create a fixed invoice, then confirm the same simulated transaction', async t => {
  const payment = { invoice_id: id, transaction_id: transaction, replayed: false, secret: 'private' };
  const calls = fixture(t, [
    health, invoice,
    health, invoice, { ...payment, invoice_status: 'seen' },
    health, invoice, { ...payment, invoice_status: 'paid' },
    health, { ...invoice, status: 'paid' },
  ]);
  assert.deepEqual(await run('create', create), { invoice_id: id, invoice_status: 'pending' });
  assert.deepEqual(await run('pending', pending), {
    invoice_id: id, invoice_status: 'seen', transaction_id: transaction, replayed: false,
  });
  assert.deepEqual(await run('confirmed', confirmed), {
    invoice_id: id, invoice_status: 'paid', transaction_id: transaction, replayed: false,
  });
  assert.deepEqual(await run('status'), { invoice_id: id, invoice_status: 'paid' });
  const read = 'invoices/' + id;
  const expected = [
    ['health'], ['invoices', create, { project: '1024', chain: 'ethereum', amount: env.CRYPTANIO_AMOUNT }],
    ['health'], [read], ['simulate', pending, { invoice_id: id, event_type: 'payment.pending' }],
    ['health'], [read], ['simulate', confirmed, {
      invoice_id: id, event_type: 'payment.confirmed', transaction_id: transaction,
    }],
    ['health'], [read],
  ];
  assert.deepEqual(calls, expected.map(([path, token, body]) => ({
    url: 'https://api.cryptanio.com/v1/' + path, method: body ? 'POST' : 'GET',
    auth: path === 'health' ? undefined : 'Bearer ' + key, token, body,
  })));
});

test('live keys and invalid or incomplete requests never reach the network', async t => {
  const calls = fixture(t, []);
  for (const action of ['status', 'create', 'pending', 'confirmed']) {
    for (const value of ['', 'ck_live_' + 'example', 'ck_test_', key + '\n']) {
      await assert.rejects(run(action, pending, { CRYPTANIO_API_KEY: value }), /test key/);
    }
    if (action !== 'status') {
      await assert.rejects(run(action), /IDEMPOTENCY_KEY/);
      await assert.rejects(run(action, 'short'), /IDEMPOTENCY_KEY/);
    }
  }
  for (const value of ['1e9', '-1', '0.000', '']) {
    await assert.rejects(run('create', create, { CRYPTANIO_AMOUNT: value }), /AMOUNT/);
  }
  await assert.rejects(run('create', create, { CRYPTANIO_CHAIN: '' }), /CHAIN/);
  await assert.rejects(run('pending', pending, { CRYPTANIO_INVOICE_ID: '' }), /INVOICE_ID/);
  await assert.rejects(run('confirmed', confirmed, { CRYPTANIO_TRANSACTION_ID: '' }), /TRANSACTION_ID/);
  await assert.rejects(run('confirmed', confirmed, { CRYPTANIO_TRANSACTION_ID: 'wrong' }), /TRANSACTION_ID/);
  await assert.rejects(run('checkout', create), /Usage/);
  assert.equal(calls.length, 0);
});

test('health must explicitly advertise an available Sandbox', async t => {
  const calls = fixture(t, [
    { status: 'ok' }, { status: 'ok', capabilities: 'sandbox_v1' },
    { status: 'ok', capabilities: ['sandbox_v10'] }, { ...health, status: 'not_ready' },
  ]);
  for (const action of ['status', 'create', 'pending', 'confirmed']) {
    await assert.rejects(run(action, pending), /unavailable/);
  }
  assert.equal(calls.length, 4);
  assert.ok(calls.every(call => !call.auth && call.url.endsWith('/health')));
});

test('refuse an invoice from another mode or a mismatched transaction', async t => {
  const calls = fixture(t, [
    health, { ...invoice, sandbox: false }, health, { ...invoice, sandbox: undefined },
    health, { ...invoice, id: 'other' }, health, invoice,
    { invoice_id: id, transaction_id: 'simulated_2', invoice_status: 'paid', replayed: false },
  ]);
  for (let i = 0; i < 3; i++) await assert.rejects(run('pending', pending), /Sandbox invoice/);
  assert.ok(calls.every(call => call.method === 'GET'));
  await assert.rejects(run('confirmed', confirmed), /Unexpected simulation/);
  assert.equal(calls.filter(call => call.method === 'POST').length, 1);
});

test('never project a credential or nested object into the command output', async t => {
  fixture(t, [
    health, { ...invoice, id: key }, health, { ...invoice, status: { secret: key } },
    health, invoice, { invoice_id: id, transaction_id: transaction, invoice_status: key, replayed: false },
  ]);
  await assert.rejects(run('create', create), /Sandbox invoice/);
  await assert.rejects(run('status'), /Sandbox invoice/);
  await assert.rejects(run('pending', pending), /Unexpected simulation/);
});
