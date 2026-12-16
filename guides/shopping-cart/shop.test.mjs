import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Cryptanio } from '../../clients/node/cryptanio.mjs';
import { total, checkout, run } from './shop.mjs';

const order = { project: '42', key: 'cart_test_000001', cart: [{ sku: 'card', quantity: 1, price: 0 }] };
const paid = { sandbox: true, project_id: '42', id: '7', reference: 'cart-991fcba1722c128b2c34', asset: 'USDT',
  chain: 'ethereum', decimals: 6, asked: '2.050000', amount: '2.050001', amount_raw: '2050001', paid: '2050001', status: 'paid' };

test('server prices, valid quantities and unique lines only', () => {
  assert.equal(total(order.cart), '2.05');
  for (const cart of [[], [order.cart[0], order.cart[0]], [{ sku: 'gift', quantity: 1 }],
    ...[0, -1, 1.5, 11, '2'].map(quantity => [{ sku: 'card', quantity }])]) {
    assert.throws(() => total(cart));
  }
});

test('same POST on retry, fresh GET for payment, exact amount to send', async t => {
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const path = new URL(url).pathname;
    if (options.method === 'POST') {
      assert.equal(path, '/v1/invoices');
      requests.push([options.headers['Idempotency-Key'], JSON.parse(options.body)]);
      return Response.json({ ...paid, status: 'pending' });
    }
    assert.equal(path, '/v1/invoices/7');
    return Response.json({ ...paid, status: requests.length === 1 ? 'pending' : 'paid' });
  });
  const api = new Cryptanio('fixture');
  assert.equal((await checkout(api, order)).ready, false);
  assert.deepEqual(await checkout(api, order), { id: '7', total: '2.05', toSend: '2.050001', status: 'paid', ready: true });
  const expected = [order.key, { amount: '2.05', reference: paid.reference, project: '42', chain: 'ethereum', asset: 'USDT' }];
  assert.deepEqual(requests, [expected, expected]);
});

test('reject unrelated invoices and malformed quotes, hold unresolved payments', async () => {
  const check = changes => checkout({ createInvoice: () => paid, getInvoice: () => ({ ...paid, ...changes }) }, order);
  for (const patch of [{ id: '8' }, { sandbox: false }, { reference: 'other' }, { project_id: '9' },
    { chain: 'tron' }, { asset: 'ETH' }, { asked: '2.050001' }, { status: 'unknown' }, { asked: 2.05 }, { amount: '0' }, { amount: '2.0500001' }]) {
    await assert.rejects(check(patch));
  }
  for (const patch of [{ status: 'late' }, { paid: '2050000' }, { needs_decision: true }, { needs_decision: null }]) {
    assert.equal((await check(patch)).ready, false);
  }
});

test('local demo and Sandbox guard', async () => {
  assert.deepEqual((await run([], {})).map(x => x.ready), [false, true]);
  await assert.rejects(run(['--sandbox'], { CRYPTANIO_API_KEY: 'production' }), /test key/);
})
