import assert from 'node:assert/strict';
import test from 'node:test';
import { run } from './main.mjs';

const env = {
  CRYPTANIO_API_KEY: 'ck_test_' + 'fixture', CRYPTANIO_PROJECT_ID: '42',
  CRYPTANIO_RUN_ID: 'saved_example_123456', CRYPTANIO_CHAIN: 'ethereum',
  CRYPTANIO_AMOUNT: '1.000000000000000001',
};
const health = { status: 'ok', capabilities: ['sandbox_v1'] };
const invoice = { id: '123', project_id: '42', sandbox: true, status: 'pending', address: 'private' };
const result = { invoice_id: '123', invoice_status: 'seen', replayed: false, transaction_id: 'simulated_31' };

function intercept(t, replies) {
  const previous = globalThis.fetch;
  t.after(() => { globalThis.fetch = previous; });
  const calls = [];
  globalThis.fetch = async (url, request) => {
    calls.push({ url, method: request.method, token: request.headers['Idempotency-Key'],
      auth: request.headers.Authorization, body: request.body && JSON.parse(request.body) });
    return new Response(JSON.stringify(replies.shift()));
  };
  return calls;
}

test('demo is local, invalid keys, amounts and modes fail before any network request', async t => {
  const calls = intercept(t, []);
  const [normal, late] = await run([], env);
  assert.equal(normal.current_status, 'paid');
  assert.equal(late.needs_decision, true);
  await assert.rejects(run(['--live'], env));
  for (const invalid of [{ CRYPTANIO_API_KEY: 'ck_live_' + 'fixture' }, { CRYPTANIO_RUN_ID: 'short' },
    { CRYPTANIO_AMOUNT: '0.0' }, { CRYPTANIO_AMOUNT: '1e5' }, { CRYPTANIO_PROJECT_ID: '' }]) {
    await assert.rejects(run(['--sandbox'], { ...env, ...invalid }));
  }
  assert.equal(calls.length, 0);
});

test('stop before writing without Sandbox, and before simulation on mismatched invoices', async t => {
  const calls = intercept(t, [{ status: 'ok' }, health, { ...invoice, sandbox: false },
    health, { ...invoice, project_id: 'other' }]);
  await assert.rejects(run(['--sandbox'], env), /unavailable/);
  assert.equal(calls.length, 1);
  await assert.rejects(run(['--sandbox'], env), /Sandbox invoice/);
  await assert.rejects(run(['--sandbox'], env), /Sandbox invoice/);
  assert.ok(calls.every(c => !c.url.endsWith('/simulate')));
});

test('one transaction, separate stable operation keys and a fresh status after replay', async t => {
  const calls = intercept(t, [health, invoice, result, { ...result, invoice_status: 'paid', replayed: true },
    { ...invoice, status: 'underpaid', needs_decision: true }]);
  const out = await run(['--sandbox'], env);
  assert.equal(calls[0].auth, undefined);
  assert.equal(calls[1].auth, 'Bearer ' + env.CRYPTANIO_API_KEY);
  assert.deepEqual(calls.map(r => r.url), ['health', 'invoices', 'simulate', 'simulate', 'invoices/123']
    .map(path => 'https://api.cryptanio.com/v1/' + path));
  assert.deepEqual(calls[1].body, { project: '42', chain: 'ethereum', amount: '1.000000000000000001' });
  assert.deepEqual(calls.slice(1, 4).map(c => c.token), ['create', 'pending', 'confirmed']
    .map(step => env.CRYPTANIO_RUN_ID + '_standard_' + step));
  assert.deepEqual(calls[2].body, { invoice_id: '123', event_type: 'payment.pending' });
  assert.deepEqual(calls[3].body, { invoice_id: '123', event_type: 'payment.confirmed', transaction_id: 'simulated_31' });
  assert.equal(out.steps[1].replayed, true);
  assert.equal(out.current_status, 'underpaid');
  assert.equal(out.needs_decision, true);
  assert.ok(!JSON.stringify(out).includes('private'));
});

test('late sends no custom event or time and does not assume a fixed result', async t => {
  const calls = intercept(t, [health, invoice, { ...result, invoice_status: 'paid' },
    { ...invoice, status: 'paid' }]);
  const out = await run(['--sandbox', 'late'], env);
  assert.deepEqual(calls[2].body, { invoice_id: '123', action: 'late' });
  assert.equal(calls[1].token, env.CRYPTANIO_RUN_ID + '_late_create');
  assert.equal(calls[2].token, env.CRYPTANIO_RUN_ID + '_late_late');
  assert.equal(out.current_status, 'paid');
  assert.equal(out.needs_decision, false);
});
