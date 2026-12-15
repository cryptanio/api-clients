import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import test from 'node:test';
import {ApiError, Cryptanio} from './cryptanio.mjs';

const key = 'test-sdk-key-not-a-real-secret';
const id = 'id /?&雪';
const invoiceKey = 'order_20261007_001';
const payload = {project: '90071992547409931234', chain: 'ethereum', amount: '12345678901234567890.000000000000000001', label: 'Quote " newline\n雪'};
const reply = {id: payload.project, amount: payload.amount, data: [], next_before: '90071992547409939999'};

async function fixture(run, handler) {
  const calls = [];
  const server = createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString();
    calls.push({method: request.method, url: request.url, headers: request.headers, body: raw ? JSON.parse(raw) : null});
    if (handler) return handler(request, response);
    response.writeHead(request.method === 'POST' && !request.url.endsWith('/cancel') ? 201 : 200, {'Content-Type': 'application/json'});
    response.end(JSON.stringify(reply));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try { await run(new Cryptanio(key, {baseUrl}), calls, baseUrl); }
  finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}

test('16 JSON methods use the public contract, encode values and preserve responses', async () => {
  await fixture(async (client, calls) => {
    const encoded = encodeURIComponent(id);
    const cases = [
      ['POST', '/v1/watches', () => client.createWatch(payload), payload],
      ['GET', '/v1/watches?project=90071992547409931234&chain=ethereum&limit=200&before=id+%2F%3F%26%E9%9B%AA', () => client.listWatches({project: payload.project, chain: 'ethereum', limit: 200, before: id})],
      ['GET', `/v1/watches/${encoded}`, () => client.getWatch(id)],
      ['DELETE', `/v1/watches/${encoded}`, () => client.deleteWatch(id)],
      ['GET', '/v1/events?project=1&watch_id=2&chain=ethereum&type=payment&address=id+%2F%3F%26%E9%9B%AA&tx_id=tx&limit=10&before=3', () => client.listEvents({project: '1', watch_id: '2', chain: 'ethereum', type: 'payment', address: id, tx_id: 'tx', limit: 10, before: '3'})],
      ['GET', '/v1/payments?watch_id=2', () => client.listPayments({watch_id: '2'})],
      ['POST', '/v1/invoices', () => client.createInvoice(payload, invoiceKey), payload],
      ['POST', '/v1/simulate', () => client.simulate(payload, invoiceKey), payload],
      ['GET', '/v1/invoices?project=1&chain=ethereum&status=pending&limit=2&before=3', () => client.listInvoices({project: '1', chain: 'ethereum', status: 'pending', limit: 2, before: '3'})],
      ['GET', `/v1/invoices/${encoded}`, () => client.getInvoice(id)],
      ['POST', `/v1/invoices/${encoded}/cancel`, () => client.cancelInvoice(id)],
      ['POST', '/v1/endpoints', () => client.createEndpoint({url: 'https://example.com/hook', events: ['payment']}), {url: 'https://example.com/hook', events: ['payment']}],
      ['GET', '/v1/endpoints', () => client.listEndpoints()],
      ['DELETE', `/v1/endpoints/${encoded}`, () => client.deleteEndpoint(id)],
      ['GET', '/v1/health', () => client.getHealth(), null, false],
      ['GET', '/v1/chains', () => client.listChains(), null, false],
    ];
    for (const [method, url, invoke, body = null, authenticated = true] of cases) {
      assert.deepEqual(await invoke(), reply);
      const call = calls.at(-1);
      assert.equal(call.method, method);
      assert.equal(call.url, url);
      assert.deepEqual(call.body, body);
      assert.equal(call.headers.authorization, authenticated ? `Bearer ${key}` : undefined);
      assert.equal(call.headers.accept, 'application/json');
      assert.equal(call.headers['idempotency-key'], ['/v1/invoices', '/v1/simulate'].includes(url) && method === 'POST' ? invoiceKey : undefined);
      if (body) assert.equal(call.headers['content-type'], 'application/json');
    }
    const first = await client.createInvoice(payload, invoiceKey);
    const second = await client.createInvoice(payload, invoiceKey);
    assert.deepEqual(first, second);
    assert.deepEqual(calls.at(-1), calls.at(-2));
    assert.equal(calls.length, cases.length + 2);
  });
});

test('302 is not followed; structured 409/429 errors expose Retry-After and redact the key', async () => {
  for (const status of [302, 409, 429]) {
    await fixture(async (client, calls) => {
      await assert.rejects(client.listEndpoints(), error => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, status);
        assert.equal(error.retry_after, '17');
        assert.equal(error.code, status === 302 ? 'redirect_not_followed' : 'test_error');
        assert.ok(!error.message.includes(key));
        return true;
      });
      assert.equal(calls.length, 1);
    }, (_request, response) => {
      response.writeHead(status, {'Content-Type': 'application/json', 'Retry-After': '17', Location: '/v1/chains'});
      response.end(JSON.stringify({error: {code: 'test_error', message: `Unexpected ${key}`}}));
    });
  }
});

test('invalid JSON, oversize body and empty 204 are explicit', async () => {
  for (const [status, raw, expected] of [[200, '<html>error</html>', 'unreadable_response'], [200, ' '.repeat(8 * 1024 * 1024 + 1), 'response_too_large'], [204, '', null]]) {
    await fixture(async client => {
      if (expected) await assert.rejects(client.getHealth(), error => error.code === expected);
      else assert.equal(await client.getHealth(), null);
    }, (_request, response) => { response.writeHead(status); response.end(raw); });
  }
});

test('invalid local inputs cause no request; public reads require no key', async () => {
  await fixture(async (client, calls, baseUrl) => {
    for (const origin of ['http://example.com', 'https://user:pass@example.com', 'https://example.com/path', 'https://example.com?x=1', 'https://example.com?', 'https://example.com#x', 'ftp://example.com']) {
      assert.throws(() => new Cryptanio(key, {baseUrl: origin}), TypeError);
    }
    for (const timeout of [0, -1, NaN, Infinity, 301]) assert.throws(() => new Cryptanio(key, {timeout}), TypeError);
    assert.doesNotThrow(() => new Cryptanio(key, {timeout: 300}));
    for (const id of ['', ' ', '.', '..', 12]) assert.throws(() => client.getWatch(id), TypeError);
    for (const filters of [{unknown: '1'}, {limit: 201}, {limit: true}, {project: 42}]) assert.throws(() => client.listWatches(filters), TypeError);
    assert.throws(() => client.createInvoice(payload, 'short'), TypeError);
    assert.throws(() => client.simulate(payload, 'short'), TypeError);
    await assert.rejects(client.createInvoice({...payload, amount: 1.1}, invoiceKey), TypeError);
    await assert.rejects(client.createWatch(null), TypeError);
    assert.equal(calls.length, 0);
    const anonymous = new Cryptanio('', {baseUrl});
    await assert.rejects(anonymous.listEndpoints(), TypeError);
    assert.equal(calls.length, 0);
    assert.deepEqual(await anonymous.getHealth(), reply);
    assert.deepEqual(await anonymous.listChains(), reply);
    assert.ok(calls.every(call => call.headers.authorization === undefined));
  });
});

test('timeouts do not retry', async () => {
  await fixture(async (_client, calls, baseUrl) => {
    const client = new Cryptanio(key, {baseUrl, timeout: 0.05});
    await assert.rejects(client.listEndpoints(), error => error.code === 'timeout');
    assert.equal(calls.length, 1);
  }, (_request, response) => setTimeout(() => { if (!response.destroyed) response.end('{}'); }, 150));
});

test('streamEvents returns closable native bytes with authenticated SSE request', async () => {
  let resolveClosed;
  const closed = new Promise(resolve => { resolveClosed = resolve; });
  const event = 'event: payment\ndata: {"amount":"0.01"}\n\n';
  await fixture(async (client, calls) => {
    const stream = await client.streamEvents();
    assert.ok(stream instanceof ReadableStream);
    const reader = stream.getReader();
    assert.equal(new TextDecoder().decode((await reader.read()).value), event);
    await reader.cancel();
    reader.releaseLock();
    await closed;
    assert.equal(calls.length, 1);
    assert.equal(calls[0].method, 'GET');
    assert.equal(calls[0].url, '/v1/stream');
    assert.equal(calls[0].headers.authorization, `Bearer ${key}`);
    assert.equal(calls[0].headers.accept, 'text/event-stream');
  }, (_request, response) => {
    response.on('close', resolveClosed);
    response.writeHead(200, {'Content-Type': 'text/event-stream'});
    response.write(event);
  });
});
