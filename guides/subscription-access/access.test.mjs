import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openLedger, expiresAt, renew, run } from './access.mjs';

const order = { account: 'a', invoice: '11', reference: 'week1', project: '42' };
const time = '2025-01-01T12:00:00Z';
const day = 86400000;

function fixture(source = order, changes = {}) {
  return { getInvoice: id => {
    assert.equal(id, source.invoice);
    return { id, project_id: source.project, sandbox: true, reference: source.reference, chain: 'ethereum',
      asset: 'ETH', decimals: 18, asked: '0.0100', amount: '0.01', amount_raw: '10000000000000000',
      paid: '10000000000000000', paid_at: time, status: 'paid', ...changes };
  } };
}

test('simultaneous retries and process restart grant one period only', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'renew-'));
  const file = join(dir, 'ledger.db');
  let db = openLedger(file);
  t.after(() => { db.close(); rmSync(dir, { recursive: true }); });
  const grant = () => renew(db, fixture(), order);
  assert.deepEqual(await Promise.all([grant(), grant()]), ['granted', 'duplicate']);
  db.close();
  db = openLedger(file);
  assert.equal(await grant(), 'duplicate');
  assert.equal(expiresAt(db, '42', 'a'), Date.parse(time) + 30 * day);
  assert.equal(expiresAt(db, '42', 'b'), 0);
  await assert.rejects(renew(db, fixture(), { ...order, account: 'b' }), /Conflicting/);
  const replacement = { ...order, invoice: '12' };
  await assert.rejects(renew(db, fixture(replacement), replacement), /UNIQUE/);
});

test('early, out-of-order and expired renewals', async t => {
  const db = openLedger();
  t.after(() => db.close());
  for (const [offset, limit] of [[10, 40], [0, 60], [80, 110]]) {
    const next = { ...order, invoice: 'i' + offset, reference: 'cycle' + offset };
    const paid_at = new Date(Date.parse(time) + offset * day).toISOString();
    await renew(db, fixture(next, { paid_at }), next);
    assert.equal(expiresAt(db, '42', 'a'), Date.parse(time) + limit * day);
  }
});

test('no access for exceptions or unrelated payments', async t => {
  const db = openLedger();
  t.after(() => db.close());
  const grant = patch => renew(db, fixture(order, patch), order, Date.parse(time));
  for (const patch of [{ status: 'seen' }, { status: 'late' }, { needs_decision: true }]) {
    assert.equal(await grant(patch), 'hold');
  }
  for (const patch of [{ sandbox: false }, { project_id: '41' }, { reference: 'x' }, { id: '9' },
    { asset: 'USDT' }, { chain: 'base' }, { asked: '0.1' }, { paid: '0' }, { amount: '0.000000000000000001', amount_raw: '1', paid: '1' },
    { amount: undefined }, { amount: '0.010000000000000001' }, { paid_at: 'unknown' },
    { paid_at: '2025-01-01T13:00:00Z' }]) await assert.rejects(grant(patch));
  assert.equal(expiresAt(db, '42', 'a'), 0);
});

test('demo retries and Sandbox guard', async () => {
  assert.deepEqual(await run([], {}), { first: 'granted', retry: 'duplicate', expiresAt: '2025-01-31T12:00:00.000Z' });
  await assert.rejects(run(['--sandbox'], { CRYPTANIO_API_KEY: 'production' }), /Sandbox/);
})
