// Node.js 18+. Read complete Cryptanio SSE frames, even across UTF-8 or CRLF boundaries.
import { pathToFileURL } from 'node:url';
import { ApiError, Cryptanio } from '../../clients/node/cryptanio.mjs';

export async function consume(stream, onEvent, signal) {
  const reader = stream.getReader();
  const stop = () => { reader.cancel().catch(() => {}); };
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let line = '', kind = '', data = [], afterCR = false, size = 0;
  signal?.addEventListener('abort', stop, { once: true });
  try {
    while (!signal?.aborted) {
      const { value, done } = await reader.read();
      if (done) {
        if (!signal?.aborted) decoder.decode(); // Detect a truncated UTF-8 sequence.
        break; // Discard an unfinished record at EOF.
      }
      for (const char of decoder.decode(value, { stream: true })) {
        if (signal?.aborted) return;
        if (afterCR && char === '\n') { afterCR = false; continue; }
        afterCR = char === '\r';
        if (++size > 65536) throw new Error('SSE frame exceeds the example limit.');
        if (!afterCR && char !== '\n') { line += char; continue; }

        if (!line) {
          if (kind === 'payment' && data.length) {
            const event = JSON.parse(data.join('\n'));
            if (event?.sandbox !== true || typeof event.event_id !== 'string' || !event.event_id
                || typeof event.event_type !== 'string' || !event.event_type) {
              throw new Error('Expected a Sandbox StreamEvent.');
            }
            if (await onEvent(event) === false) return;
          }
          kind = '';
          data = [];
          size = 0;
          continue;
        }
        // Comments, retry hints and other fields need no action in a single session.
        const colon = line.indexOf(':');
        const name = colon < 0 ? line : line.slice(0, colon);
        const text = colon < 0 ? '' : line.slice(colon + 1).replace(/^ /, '');
        if (name === 'event') kind = text;
        if (name === 'data') data.push(text);
        line = '';
      }
    }
  } finally {
    signal?.removeEventListener('abort', stop);
    try { await reader.cancel(); } finally { reader.releaseLock(); }
  }
}

function demo() {
  const frame = (id, type) => 'event: payment\r\ndata: ' + JSON.stringify({
    sandbox: true, event_id: id, event_type: type, project_name: '店',
    occurred_at: '2026-10-06T10:00:00Z', chain: 'ethereum',
  }) + '\r\n\r\n';
  const bytes = new TextEncoder().encode(': connected\n\nretry: 5000\n\n'
    + frame('201', 'payment.pending') + ': ping\n\n' + frame('202', 'payment.confirmed'));
  return new ReadableStream({
    start(controller) {
      const cut = bytes.indexOf(0xe5) + 1; // Inside the UTF-8 encoding of 店.
      controller.enqueue(bytes.slice(0, cut));
      controller.enqueue(bytes.slice(cut));
      controller.close();
    },
  });
}

export async function run(args, env, print) {
  let stream;
  if (!args.length) {
    stream = demo();
  } else {
    if (args.length !== 1 || args[0] !== '--sandbox' || !/^ck_test_[A-Za-z0-9_-]+$/.test(env.CRYPTANIO_API_KEY)) {
      throw new Error('Use --sandbox with a Sandbox key, or no arguments for the demo.');
    }
    const api = new Cryptanio(env.CRYPTANIO_API_KEY, { timeout: 90 });
    const health = await api.getHealth();
    if (health?.status !== 'ok' || !Array.isArray(health.capabilities)
        || !health.capabilities.includes('sandbox_v1')) throw new Error('Sandbox v1 unavailable.');
    stream = await api.streamEvents();
  }

  const controller = new AbortController();
  const stop = () => controller.abort();
  process.once('SIGINT', stop);
  const timer = setTimeout(stop, 60000);
  let count = 0;
  try {
    await consume(stream, event => {
      print({ event_id: event.event_id, event_type: event.event_type });
      return ++count < 3;
    }, controller.signal);
    return count;
  } finally {
    clearTimeout(timer);
    process.off('SIGINT', stop);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const count = await run(process.argv.slice(2), process.env, event => console.log(JSON.stringify(event)));
    console.log(JSON.stringify({ received: count }));
  } catch (error) {
    // Parsing diagnostics can contain pieces of the payload. Do not log them.
    console.error(error instanceof ApiError ? 'API request failed. HTTP ' + error.status
      : 'Stream stopped. Check the Sandbox key, stream permission and event format.');
    process.exitCode = 1;
  }
}
