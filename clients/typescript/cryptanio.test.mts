import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import test from 'node:test';
import { ApiError, Cryptanio, type InvoiceRequest } from './cryptanio.mjs';

const key = 'local-fixture-key';
const operation = 'fixture_order_12345';
const id = '90071992547409931234 /雪';
const invoice: InvoiceRequest = { chain: 'ethereum', amount: '1.000000000000000001' };
const payload = { id, ...invoice, data: [], next_before: id };
const event = 'event: payment\ndata: {"amount":"1.000000000000000001"}\n\n';

test('each TypeScript operation matches the published HTTP contract', async t => {
  const paths = JSON.parse(readFileSync(new URL('../../openapi/openapi.json', import.meta.url), 'utf8')).paths;
  const calls: { url: URL; method?: string; auth?: string; token?: string; accept?: string; body?: unknown }[] = [];
  let status = 200;
  const server = createServer(async (req, res) => {
    let raw = '';
    req.setEncoding('utf8');
    for await (const chunk of req) raw += chunk;
    calls.push({
      url: new URL(req.url!, 'http://localhost'), method: req.method, auth: req.headers.authorization,
      token: req.headers['idempotency-key'] as string | undefined, accept: req.headers.accept,
      body: raw ? JSON.parse(raw) : undefined,
    });
    if (status !== 200) {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Retry-After': '3', Location: '/wrong' });
      res.end(JSON.stringify({ error: { code: 'rate_limit', message: key } }));
    } else if (req.url === '/v1/stream') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      res.end(event);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(payload));
    }
  });
  await new Promise<void>(ready => server.listen(0, '127.0.0.1', ready));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = 'http://127.0.0.1:' + address.port;
  const api = new Cryptanio(key, { baseUrl });

  const watch = { chain: 'ethereum', address: 'test' };
  const endpoint = { url: 'https://example.org/webhook' };
  const scenario = { invoice_id: id };
  type Case = [keyof Cryptanio, () => Promise<unknown>, object?, Record<string, string>?];
  const cases: Case[] = [
    ['createWatch', () => api.createWatch(watch), watch],
    ['listWatches', () => api.listWatches({ project: id }), undefined, { project: id }],
    ['getWatch', () => api.getWatch(id)],
    ['deleteWatch', () => api.deleteWatch(id)],
    ['listEvents', () => api.listEvents({ limit: 200, before: id }), undefined, { limit: '200', before: id }],
    ['listPayments', () => api.listPayments({ watch_id: id }), undefined, { watch_id: id }],
    ['createInvoice', () => api.createInvoice(invoice, operation), invoice],
    ['listInvoices', () => api.listInvoices({ status: 'paid' }), undefined, { status: 'paid' }],
    ['getInvoice', () => api.getInvoice(id)],
    ['cancelInvoice', () => api.cancelInvoice(id)],
    ['createEndpoint', () => api.createEndpoint(endpoint), endpoint],
    ['listEndpoints', () => api.listEndpoints()],
    ['deleteEndpoint', () => api.deleteEndpoint(id)],
    ['getHealth', () => api.getHealth()],
    ['listChains', () => api.listChains()],
    ['streamEvents', async () => new Response(await api.streamEvents()).text()],
    ['simulate', () => api.simulate(scenario, operation), scenario],
  ];
  const expected = new Map<string, [string, string]>();
  for (const path of Object.keys(paths)) {
    for (const method of Object.keys(paths[path])) {
      expected.set(paths[path][method].operationId, [method.toUpperCase(), path.replace('{id}', encodeURIComponent(id))]);
    }
  }
  assert.equal(expected.size, 17);
  for (const [name, invoke, body, filters = {}] of cases) {
    const stream = name === 'streamEvents';
    assert.deepEqual(await invoke(), stream ? event : payload);
    const request = calls.at(-1)!;
    assert.deepEqual([request.method, request.url.pathname], expected.get(name));
    assert.deepEqual(request.body, body);
    assert.deepEqual(Object.fromEntries(request.url.searchParams), filters);
    assert.equal(request.accept, stream ? 'text/event-stream' : 'application/json');
    assert.equal(request.auth, ['listChains', 'getHealth'].includes(name) ? undefined : 'Bearer ' + key);
    assert.equal(request.token, ['createInvoice', 'simulate'].includes(name) ? operation : undefined);
    expected.delete(name);
  }
  assert.equal(expected.size, 0);
  assert.throws(() => new Cryptanio(key, { baseUrl: 'http://example.org' }), TypeError);
  assert.throws(() => new Cryptanio('bad\nheader'), TypeError);
  assert.throws(() => api.listWatches({ limit: 0 }), TypeError);
  assert.throws(() => api.createInvoice(invoice, 'short'), TypeError);
  await assert.rejects(new Cryptanio('', { baseUrl }).listEvents(), TypeError);
  assert.equal(calls.length, 17);
  for (status of [302, 429]) {
    await assert.rejects(api.createInvoice(invoice, operation), (error: unknown) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.status, status);
      assert.equal(error.code, status === 302 ? 'redirect_not_followed' : 'rate_limit');
      assert.equal(error.retry_after, '3');
      assert.ok(!error.message.includes(key));
      return true;
    });
  }
  assert.equal(calls.length, 19);
});
