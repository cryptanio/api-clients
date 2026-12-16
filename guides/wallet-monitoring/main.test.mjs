import test from 'node:test';
import assert from 'node:assert/strict';
import { report, run } from './main.mjs';

const env = {
  CRYPTANIO_PROJECT_ID: '42', CRYPTANIO_CHAIN: 'ethereum',
  CRYPTANIO_API_KEY: 'ck_test_' + 'fixture', CRYPTANIO_ADDRESS: 'fixture-address',
};
const watch = { sandbox: true, project_id: '42', chain: 'ethereum', service: 'monitoring',
  status: 'active', id: '90071992547409931234' };

test('demo ignores ambient credentials and keeps separate watches', async () => {
  assert.deepEqual((await run([], env)).watches, [
    { watch_id: '102', changes: 2, latest: 'payment.rolled_back' },
    { watch_id: '101', changes: 1, latest: 'payment.pending' },
  ]);
});

test('scope, direction, null payments, duplicate IDs and empty watches', async () => {
  const incoming = {
    event_id: '100', sandbox: true, watch_id: watch.id, chain: 'ethereum',
    event_type: 'payment.confirmed', payment: { direction: 'in' },
  };
  const result = await report({
    listWatches(filters) {
      assert.deepEqual(filters, { project: '42', chain: 'ethereum', limit: 100 });
      return { data: [watch, { ...watch, id: '2' }, { ...watch, id: '3', project_id: '43' },
        { ...watch, id: '4', sandbox: false }, { ...watch, id: '5', status: 'paused' }] };
    },
    listEvents(filters) {
      assert.deepEqual(filters, { project: '42', chain: 'ethereum', limit: 50 });
      return { data: [incoming, incoming, { ...incoming, event_id: '99', sandbox: false },
        { ...incoming, event_id: '98', watch_id: '3' }, { ...incoming, event_id: '97', payment: null },
        { ...incoming, event_id: '96', payment: { direction: 'out' } }], next_before: '96' };
    },
  }, '42', 'ethereum');
  assert.deepEqual(result, { watches: [
    { watch_id: watch.id, changes: 1, latest: 'payment.confirmed' },
    { watch_id: '2', changes: 0, latest: null },
  ], more_events: true, more_watches: false });
});

test('only explicit Sandbox add writes, with a capability check and no retries', async t => {
  const previous = globalThis.fetch;
  t.after(() => { globalThis.fetch = previous; });
  const calls = [];
  const health = { status: 'ok', capabilities: ['sandbox_v1'] };
  const replies = [{ status: 'ok' }, health, watch, health, { data: [watch] }, { data: [] }];
  globalThis.fetch = async (url, req) => {
    calls.push({ url, ...req });
    return new Response(JSON.stringify(replies.shift()));
  };
  const add = ['--sandbox', 'add'];
  await assert.rejects(run(['--live'], env));
  await assert.rejects(run(add, { ...env, CRYPTANIO_API_KEY: 'ck_live_' + 'fixture' }));
  assert.equal(calls.length, 0);
  await assert.rejects(run(add, env), /unavailable/);
  assert.equal(calls.length, 1);
  assert.deepEqual(await run(add, env), { watch_id: watch.id });
  await run(['--sandbox'], env);
  assert.deepEqual(calls.map(c => c.method), ['GET', 'GET', 'POST', 'GET', 'GET', 'GET']);
  assert.equal(calls[1].headers.Authorization, undefined);
  assert.equal(calls[2].url, 'https://api.cryptanio.com/v1/watches');
  assert.deepEqual(JSON.parse(calls[2].body), {
    project: '42', chain: 'ethereum', address: 'fixture-address', asset: 'native',
  });
});
