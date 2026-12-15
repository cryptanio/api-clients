import { createServer } from 'node:http';

// Только loopback: одинаковые fixture для всех публичных методов, без внешнего I/O.
let calls = 0, streamClosed = 0, badStream = false;
const server = createServer(async (req, res) => {
  calls++;
  const url = new URL(req.url, 'http://localhost');
  let data = '';
  for await (const chunk of req) data += chunk;
  if (url.pathname === '/v1/watches/stats') {
    res.end(JSON.stringify({ calls, streamClosed })); return;
  }
  if (url.pathname === '/v1/stream') {
    if (badStream) { badStream = false; res.end('{}'); return; }
    res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    res.write('event: payment.confirmed\ndata: {"id":"42"}\n\n');
    res.on('close', () => { streamClosed++; }); return;
  }
  if (url.pathname === '/v1/watches/redirect') {
    res.writeHead(302, { Location: '/forbidden' }); res.end(); return;
  }
  if (url.pathname === '/v1/watches/bad-stream') { badStream = true; res.end('{}'); return; }
  if (url.pathname === '/forbidden') {
    res.writeHead(500); res.end('{"error":{"code":"redirect_followed","message":"No"}}'); return;
  }
  if (url.pathname === '/v1/watches/conflict') {
    res.writeHead(409); res.end('{"error":{"code":"conflict","message":"qa-secret failed"}}'); return;
  }
  if (url.pathname === '/v1/watches/rate') {
    res.writeHead(429, { 'Retry-After': '12' }); res.end('{"error":{"code":"rate_limited","message":"Wait"}}'); return;
  }
  if (url.pathname === '/v1/watches/bad') { res.end('{"id":'); return; }
  if (url.pathname === '/v1/watches/large') { res.end(' '.repeat(8 * 1024 * 1024 + 1)); return; }
  if (url.pathname === '/v1/watches/slow') { setTimeout(() => res.end('{}'), 200); return; }
  if (url.pathname === '/v1/watches/numeric') { res.end('{"number":9223372036854775808}'); return; }
  if (url.pathname === '/v1/watches/empty') { res.writeHead(204); res.end(); return; }
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    id: '9007199254740995', amount: '12345678901234567890.000000000000000001', next_before: '990000000000000001',
    method: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams),
    body: data ? JSON.parse(data) : null, key: req.headers['idempotency-key'] ?? '', auth: req.headers.authorization ?? '', accept: req.headers.accept,
  }));
});
server.listen(0, '127.0.0.1', () => console.log(server.address().port));
