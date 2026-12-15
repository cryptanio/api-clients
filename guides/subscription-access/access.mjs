// Node.js 24. The application owns the access policy. No automatic debit.
import { DatabaseSync } from 'node:sqlite';
import { Cryptanio } from '../../clients/node/cryptanio.mjs';

const period = 30 * 24 * 60 * 60 * 1000;
const validId = id => typeof id === 'string' && /^(?!ck_)[\w-]{1,120}$/.test(id);

export function openLedger(file = ':memory:') {
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS renewals (
    project TEXT NOT NULL, invoice TEXT NOT NULL, reference TEXT NOT NULL,
    account TEXT NOT NULL, paid_at INTEGER NOT NULL,
    PRIMARY KEY (project, invoice), UNIQUE (project, reference)
  ) STRICT`);
  return db;
}

export function expiresAt(db, project, account) {
  // Recompute in payment order even when notifications arrive out of order.
  const rows = db.prepare('SELECT paid_at FROM renewals WHERE project=? AND account=? ORDER BY paid_at');
  let until = 0;
  for (const row of rows.iterate(project, account)) until = Math.max(until, row.paid_at) + period;
  return until;
}

function wei(eth) {
  if (typeof eth !== 'string' || !/^(0|[1-9]\d{0,14})(\.\d{1,18})?$/.test(eth)) throw new Error('Invalid ETH amount');
  const [whole, fraction = ''] = eth.split('.');
  return BigInt(whole + fraction.padEnd(18, '0'));
}

// Load order from your own database. Never trust a user-supplied account or invoice.
export async function renew(db, api, order, now = Date.now()) {
  const { project, invoice, reference, account } = order;
  if (![project, invoice, reference, account].every(validId)) throw new Error('Invalid order');
  const current = await api.getInvoice(invoice);
  if (current?.sandbox !== true || current.id !== invoice || current.project_id !== project ||
      current.reference !== reference || current.chain !== 'ethereum' || current.asset !== 'ETH' ||
      current.decimals !== 18 || wei(current.asked) !== wei('0.01')) {
    throw new Error('Invoice does not match this 0.01 ETH order');
  }
  if (current.status !== 'paid' || (current.needs_decision !== undefined && current.needs_decision !== false)) {
    return 'hold';
  }
  const time = Date.parse(current.paid_at);
  if (wei(current.amount) < wei(current.asked) || wei(current.amount).toString() !== current.amount_raw ||
      current.paid !== current.amount_raw || typeof current.paid_at !== 'string' ||
      !current.paid_at.endsWith('Z') || !Number.isFinite(time) || time <= 0 || time > now) {
    throw new Error('Check the received amount and payment time');
  }
  // The grant is one atomic insert. Another invoice for the same billing cycle is a conflict.
  const result = db.prepare(`INSERT INTO renewals (project, invoice, reference, account, paid_at)
    VALUES (?, ?, ?, ?, ?) ON CONFLICT(project, invoice) DO NOTHING`)
    .run(project, invoice, reference, account, time);
  if (result.changes) return 'granted';
  const old = db.prepare('SELECT * FROM renewals WHERE project=? AND invoice=?').get(project, invoice);
  if (old.reference !== reference || old.account !== account || old.paid_at !== time) throw new Error('Conflicting payment');
  return 'duplicate';
}

export async function run(args, env) {
  let order, api;
  if (args.length === 0) {
    order = { project: '42', invoice: '71', reference: 'lesson-1', account: 'reader' };
    api = { getInvoice: () => ({ id: '71', reference: 'lesson-1', project_id: '42', sandbox: true,
      status: 'paid', chain: 'ethereum', asset: 'ETH', decimals: 18, asked: '0.01',
      amount: '0.01', amount_raw: '10000000000000000', paid: '10000000000000000', paid_at: '2025-01-01T12:00:00Z' }) };
  } else {
    const { CRYPTANIO_API_KEY: token, CRYPTANIO_PROJECT_ID: project, CRYPTANIO_INVOICE_ID: invoice,
      CRYPTANIO_REFERENCE: reference } = env;
    if (args.length !== 1 || args[0] !== '--sandbox' || !/^ck_test_[\w-]+$/.test(token) ||
        ![project, invoice, reference].every(validId)) throw new Error('Check Sandbox settings');
    order = { project, invoice, reference, account: 'reader' };
    api = new Cryptanio(token);
    const health = await api.getHealth();
    if (health.status !== 'ok' || !Array.isArray(health.capabilities) || !health.capabilities.includes('sandbox_v1')) throw new Error('Sandbox unavailable');
  }
  const db = openLedger();
  try {
    const first = await renew(db, api, order);
    const retry = await renew(db, api, order);
    const until = expiresAt(db, order.project, order.account);
    return { first, retry, expiresAt: until ? new Date(until).toISOString() : null };
  } finally { db.close(); }
}

if (import.meta.main) {
  try { console.log(await run(process.argv.slice(2), process.env)); }
  catch {
    console.error('Check the Sandbox order, payment details and server clock. No access was issued outside this demo.');
    process.exitCode = 1;
  }
}
