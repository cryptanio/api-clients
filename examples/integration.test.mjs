import test from 'node:test';
import assert from 'node:assert/strict';
import { watchAddress, startCheckout, hasPaid, readStream } from './integration.mjs';

test('a watch belongs to the selected project', () => {
  const api = { createWatch: body => body };
  assert.deepEqual(watchAddress(api, '1', 'ethereum', 'address'), {
    project: '1', chain: 'ethereum', address: 'address', asset: 'native',
  });
});

test('interactive creation preserves amounts, order and operation key', async () => {
  const order = {project:'2', reference:'order-123', usd:'12.50'};
  const operation = 'order_123_attempt_1';
  const reply = {id:'9007199254740993', sandbox:false, checkout_url:'https://example.org/pay'};
  const api = { createInvoice(body, key) {
    assert.deepEqual(body, {project:'2', reference:'order-123', invoice_currency:'USD', invoice_amount:'12.50'});
    assert.equal(key, operation);
    return reply;
  }};
  assert.deepEqual(await startCheckout(api, order, operation), {invoiceId:reply.id, checkoutUrl:reply.checkout_url});
  reply.sandbox = true;
  await assert.rejects(startCheckout(api, order, operation));
  await assert.rejects(startCheckout(api, {...order,usd:12.5}, operation));
});

test('only the paid Live invoice tied to the stored order qualifies', async () => {
  const order = {project:'2', invoiceId:'42', reference:'order-42'};
  const bill = {project_id:'2', id:'42', reference:'order-42', sandbox:false, status:'paid'};
  const check = patch => hasPaid({getInvoice(id) {
    assert.equal(id, order.invoiceId);
    return {...bill, ...patch};
  }}, order);
  assert.equal(await check({}), true);
  for (const patch of [{status:'seen'}, {status:'partial'}, {needs_decision:true}, {project_id:'3'},
      {id:'43'}, {sandbox:undefined}, {sandbox:true}, {reference:'another-order'}]) {
    assert.equal(await check(patch), false);
  }
});

test('a stream is closed when the consumer stops or throws', async () => {
  for (const throws of [true, false]) {
    let closed = false;
    const api = {streamEvents: () => new ReadableStream({
      start(controller) { controller.enqueue(new Uint8Array([65])); },
      cancel() { closed = true; },
    })};
    const done = readStream(api, chunk => {
      assert.equal(chunk[0], 65);
      if (throws) throw new Error('parser');
      return false;
    });
    if (throws) await assert.rejects(done, /parser/);
    else await done;
    assert.equal(closed, true);
  }
});
