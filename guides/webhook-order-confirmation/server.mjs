// One merchant-controlled order. Sandbox only. This records a test credit and never ships goods.
import { createHmac, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { isAbsolute } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import { Cryptanio } from '../../clients/node/cryptanio.mjs';
import { readSignedWebhook } from '../../examples/webhooks/webhook-node.mjs';

export function receiver({ api, db, secret, order }) {
  if (!secret || !order.project || !order.reference || !order.invoice) throw new Error('Incomplete configuration.');
  // The row IS the local credit. A single insert records both the event and the
  // order, including when two deliveries pass the API check at the same time.
  db.exec(`CREATE TABLE IF NOT EXISTS sandbox_credits (
    project TEXT NOT NULL, reference TEXT NOT NULL, invoice TEXT NOT NULL, event TEXT NOT NULL,
    PRIMARY KEY (project, reference), UNIQUE (project, invoice), UNIQUE (project, event)
  )`);
  const insert = db.prepare('INSERT INTO sandbox_credits VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING');
  const seen = db.prepare('SELECT 1 FROM sandbox_credits WHERE project = ? AND (reference = ? OR invoice = ? OR event = ?)');

  return async function receive(raw, headers) {
    const event = readSignedWebhook(secret, headers['x-timestamp'], raw, headers['x-signature'], headers);
    if (!event) return [401, 'invalid'];
    if (event.mode !== 'test' || event.sandbox !== true || event.service !== 'payments' ||
        event.event_type !== 'payment.confirmed' || event.payment?.direction !== 'in' ||
        event.payment.simulated !== true || event.project_id !== order.project ||
        event.invoice?.id !== order.invoice || event.invoice.reference !== order.reference) {
      return [204, ''];
    }
    const row = [order.project, order.reference, order.invoice, event.event_id];
    if (seen.get(...row)) return [200, 'duplicate'];
    // Re-read the merchant's saved invoice ID, never an ID supplied by a buyer.
    const invoice = await api.getInvoice(order.invoice);
    if (invoice?.sandbox !== true || invoice.project_id !== order.project ||
        invoice.id !== order.invoice || invoice.reference !== order.reference) return [409, 'mismatch'];
    if (invoice.status !== 'paid' || (invoice.needs_decision !== undefined && invoice.needs_decision !== false)) {
      return [200, 'review'];
    }
    return [200, insert.run(...row).changes === 1 ? 'credited' : 'duplicate'];
  };
}

export function httpServer(receive) {
  const server = createServer(async (req, res) => {
    function send(status, text) {
      res.writeHead(status, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
      res.end(text);
    }
    if (req.method !== 'POST' || req.url !== '/webhook') return send(404, 'not found');
    try {
      const chunks = [];
      let size = 0;
      for await (const part of req) {
        size += part.length;
        if (size > 64 * 1024) return send(413, 'too large');
        chunks.push(part);
      }
      const [status, text] = await receive(Buffer.concat(chunks), req.headers);
      send(status, text);
      if (text === 'credited' || text === 'review') console.log('Sandbox order:', text);
    } catch {
      // Database or API failure. Never acknowledge an uncertain write or log the request.
      send(503, 'retry');
    }
  });
  server.requestTimeout = 8000;
  return server;
}

async function demo() {
  const db = new DatabaseSync(':memory:');
  try {
    const order = { project: 'demo', invoice: 'sample', reference: 'mug-1' };
    const secret = randomBytes(32).toString('hex');
    const invoice = { project_id: order.project, reference: order.reference, id: order.invoice, sandbox: true, status: 'paid' };
    const receive = receiver({ api: { getInvoice: async () => invoice }, db, secret, order });
    const raw = Buffer.from(JSON.stringify({
      schema_version: 'v1', event_type: 'payment.confirmed', event_id: 'sample-event',
      mode: 'test', service: 'payments', sandbox: true, project_id: order.project,
      payment: { direction: 'in', simulated: true }, invoice: { id: order.invoice, reference: order.reference }
    }));
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = createHmac('sha256', secret).update(timestamp + '.').update(raw).digest('hex');
    const headers = { 'x-timestamp': timestamp, 'x-signature': signature };
    for (const body of [raw, raw, Buffer.concat([raw, Buffer.from(' ')])]) console.log(...await receive(body, headers));
    console.log('Sandbox credits:', db.prepare('SELECT count(*) AS count FROM sandbox_credits').get().count);
  } finally {
    db.close();
  }
}

export async function main(args, env) {
  if (!args.length) return demo();
  if (args.length !== 1 || args[0] !== '--sandbox') throw new Error('Expected --sandbox.');
  const { CRYPTANIO_API_KEY: key, CRYPTANIO_WEBHOOK_SECRET: secret,
    CRYPTANIO_PROJECT_ID: project, CRYPTANIO_INVOICE_ID: invoice,
    CRYPTANIO_ORDER_REF: reference, CRYPTANIO_ORDER_DB: path } = env;
  if (!/^ck_test_[A-Za-z0-9_-]+$/.test(key) || !secret?.trim() || !isAbsolute(path || '') ||
      ![project, invoice, reference].every(value => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(value))) {
    throw new Error('Missing Sandbox settings.');
  }
  const api = new Cryptanio(key, { timeout: 5 });
  const health = await api.getHealth();
  if (health?.status !== 'ok' || !Array.isArray(health.capabilities) || !health.capabilities.includes('sandbox_v1')) {
    throw new Error('Sandbox unavailable.');
  }
  process.umask(0o077);
  const db = new DatabaseSync(path);
  const server = httpServer(receiver({ api, db, secret, order: { project, invoice, reference } }));
  server.once('close', () => db.close());
  server.once('error', () => {
    console.error('Cannot start the local listener.');
    db.close();
    process.exitCode = 1;
  });
  server.listen(8787, '127.0.0.1', () => console.log('Listening on http://127.0.0.1:8787/webhook (Sandbox only)'));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2), process.env).catch(() => {
    console.error('Stopped. Check the --sandbox flag, test credentials, saved order, database path and API availability.');
    process.exitCode = 1;
  });
}
