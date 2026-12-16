import test from 'node:test';
import assert from 'node:assert/strict';
import { consume, run } from './main.mjs';

const encoder = new TextEncoder();
function source(chunks, cancel) {
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(typeof chunk === 'string' ? encoder.encode(chunk) : chunk);
      if (!cancel) controller.close();
    },
    cancel,
  });
}
const frame = id => 'event: payment\ndata: ' + JSON.stringify({
  sandbox: true, event_id: id, event_type: 'payment.pending', project_name: '店',
}) + '\n\n';

test('split UTF-8 and CRLF, comments, retry and multiline data, and no dispatch at unfinished EOF', async () => {
  const bytes = encoder.encode(': ping\r\nretry: 5000\r\n\r\nevent: payment\r\ndata: {"sandbox":true,\r\n'
    + 'data: "event_id":"a","event_type":"payment.confirmed","project_name":"店"}\r\n\r\n'
    + frame('b').replaceAll('\n', '\r') + 'event: other\ndata: not JSON\n\n' + frame('incomplete').trimEnd());
  const events = [];
  const stream = source([...bytes].map(byte => Uint8Array.of(byte)));
  await consume(stream, async event => { events.push(event); });
  assert.deepEqual(events.map(e => [e.event_id, e.project_name]), [['a', '店'], ['b', '店']]);
  assert.equal(stream.locked, false);
});

test('two records in a chunk and a deliberate early stop release the reader', async () => {
  let cancelled = false;
  const stream = source([frame('a') + frame('b') + frame('c')], () => { cancelled = true; });
  const events = [];
  await consume(stream, event => events.push(event.event_id) < 2);
  assert.deepEqual(events, ['a', 'b']);
  assert.equal(cancelled, true);
  assert.equal(stream.locked, false);
});

test('abort an idle read and release the connection', async () => {
  let closed = false;
  const stream = source([], () => { closed = true; });
  const controller = new AbortController();
  const pending = consume(stream, assert.fail, controller.signal);
  controller.abort();
  await pending;
  assert.equal(closed, true);
  assert.equal(stream.locked, false);
});

test('invalid data, other modes, oversized frames and consumer errors close the stream', async () => {
  for (const input of [Uint8Array.of(255), 'event: payment\ndata: {bad}\n\n',
    frame('x').replace('true', 'false'), 'x'.repeat(65537), frame('throws')]) {
    let cancelled = false;
    const stream = source([input], () => { cancelled = true; });
    await assert.rejects(consume(stream, event => {
      if (event.event_id === 'throws') throw new Error('Stopped by consumer.');
      return false;
    }));
    assert.equal(cancelled, true);
    assert.equal(stream.locked, false);
  }
});

test('demo stays offline, Sandbox checks credentials and capabilities before opening the stream', async t => {
  const previous = globalThis.fetch;
  t.after(() => { globalThis.fetch = previous; });
  const calls = [];
  globalThis.fetch = async (url, request) => {
    calls.push([url, request.headers.Authorization]);
    if (url.endsWith('/health')) return new Response(JSON.stringify({
      status: 'ok', capabilities: calls.length > 1 ? ['sandbox_v1'] : [],
    }));
    return new Response(frame('1') + frame('2') + frame('3') + frame('4'),
      { headers: { 'Content-Type': 'text/event-stream' } });
  };
  const env = { CRYPTANIO_API_KEY: 'ck_test_' + 'fixture' };
  assert.equal(await run([], env, () => {}), 2);
  await assert.rejects(run(['--sandbox'], { CRYPTANIO_API_KEY: 'ck_live_' + 'fixture' }, assert.fail));
  assert.equal(calls.length, 0);
  await assert.rejects(run(['--sandbox'], env, assert.fail), /unavailable/);
  assert.equal(calls.length, 1);
  const received = [];
  assert.equal(await run(['--sandbox'], env, e => received.push(e)), 3);
  assert.deepEqual(received.map(e => e.event_id), ['1', '2', '3']);
  assert.deepEqual(calls[1], ['https://api.cryptanio.com/v1/health', undefined]);
  assert.deepEqual(calls[2], ['https://api.cryptanio.com/v1/stream', 'Bearer ' + env.CRYPTANIO_API_KEY]);
});
