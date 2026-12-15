// Compile-time API checks. This function is never called.
import type { Cryptanio, Invoice, InvoiceRequest, Simulation } from './cryptanio.mjs';

async function contract(api: Cryptanio, key: string) {
  const payment = { chain: 'ethereum', amount: '0.000000000000000001' } satisfies InvoiceRequest;
  const quote = { invoice_amount: '10.00', invoice_currency: 'USD' } satisfies InvoiceRequest;
  const invoice: Invoice = await api.createInvoice(payment, key);
  await api.createInvoice(quote, key);
  await api.createInvoice({ ...payment, ...quote }, key);
  const reply: Simulation = await api.simulate({ invoice_id: invoice.id, action: 'late' }, key);
  const events = await api.listEvents({ watch_id: reply.watch_id, limit: 1 });
  const amount: string | undefined = events.data[0]?.payment?.amount;
  const stream: ReadableStream<Uint8Array> = await api.streamEvents();
  await stream.cancel();

  // @ts-expect-error A monetary amount cannot be a number.
  await api.createInvoice({ chain: 'ethereum', amount: 0.5 }, key);
  // @ts-expect-error Interactive checkout cannot preselect an asset.
  await api.createInvoice({ ...quote, asset: 'native' }, key);
  // @ts-expect-error A quote needs both currency and amount.
  await api.createInvoice({ ...payment, invoice_currency: 'USD' }, key);
  // @ts-expect-error Creating an invoice requires an idempotency key.
  await api.createInvoice(payment);
  // @ts-expect-error IDs are opaque strings.
  await api.getInvoice(42);
  // @ts-expect-error Select one simulation target.
  await api.simulate({ invoice_id: '1', watch_id: '2' }, key);
  // @ts-expect-error Expiry requires an invoice.
  await api.simulate({ watch_id: '1', action: 'expire' }, key);
  // @ts-expect-error Only invoice lists have a status filter.
  await api.listWatches({ status: 'paid' });
  // @ts-expect-error Limits are numbers.
  await api.listEvents({ limit: '5' });
  // @ts-expect-error Unknown status.
  await api.listInvoices({ status: 'complete' });
  // @ts-expect-error JSON amounts stay strings.
  const invalid: number = invoice.amount;
}
