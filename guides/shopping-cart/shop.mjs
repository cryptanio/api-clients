// Node.js 24. Run on the server. No network unless --sandbox is selected.
import { createHash } from 'node:crypto';
import { Cryptanio } from '../../clients/node/cryptanio.mjs';

const states = new Set(['pending', 'seen', 'paid', 'partial', 'underpaid', 'overpaid', 'late', 'expired', 'canceled']);
const catalogue = new Map([['print', 1295], ['card', 205]]); // hundredths of USDT

export function total(cart) {
  if (!Array.isArray(cart) || cart.length === 0) throw new Error('Empty cart');
  let cents = 0;
  const seen = new Set();
  for (const { sku, quantity } of cart) {
    if (!catalogue.has(sku) || seen.has(sku) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new Error('Invalid cart line');
    }
    seen.add(sku);
    cents += catalogue.get(sku) * quantity;
  }
  return Math.floor(cents / 100) + '.' + String(cents % 100).padStart(2, '0');
}

// USDT on Ethereum has six decimal places. Compare the quote without rounding.
function units(value) {
  if (typeof value !== 'string' || !/^(0|[1-9]\d{0,14})(\.\d{1,6})?$/.test(value)) throw new Error('Invalid USDT amount');
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole + fraction.padEnd(6, '0'));
}

const reference = key => 'cart-' + createHash('sha256').update(key).digest('hex').slice(0, 20);

export async function checkout(api, order) {
  // The caller loads the frozen cart and this unique, stable key from the store.
  const { project, key, cart } = order;
  if (!/^(?!ck_)[\w-]{16,80}$/.test(key) || !project || !/^(?!ck_)[\w-]+$/.test(project)) throw new Error('Invalid order');
  const amount = total(cart);
  const request = { project, reference: reference(key), chain: 'ethereum', asset: 'USDT', amount };
  const created = await api.createInvoice(request, key);
  if (created?.sandbox !== true || created.project_id !== project || typeof created.id !== 'string' || !/^(?!ck_)[\w-]{1,120}$/.test(created.id)) {
    throw new Error('Unexpected invoice');
  }
  const invoice = await api.getInvoice(created.id);
  if (invoice?.sandbox !== true || invoice.id !== created.id || invoice.project_id !== project ||
      invoice.reference !== request.reference || invoice.chain !== request.chain || invoice.asset !== request.asset ||
      invoice.decimals !== 6 || units(invoice.asked) !== units(amount) || units(invoice.amount) < units(amount) || !states.has(invoice.status) ||
      units(invoice.amount).toString() !== invoice.amount_raw || invoice.amount_raw !== created.amount_raw) {
    throw new Error('Invoice does not match order');
  }
  return { id: invoice.id, total: amount, toSend: invoice.amount, status: invoice.status,
    ready: invoice.status === 'paid' && invoice.paid === invoice.amount_raw && (invoice.needs_decision === undefined || invoice.needs_decision === false) };
}

const cart = [{ sku: 'print', quantity: 2 }, { sku: 'card', quantity: 1 }];

export async function run(args, env) {
  if (!args.length) {
    const order = { project: '42', key: 'demo_order_000001', cart };
    const invoice = { id: '301', sandbox: true, project_id: '42', reference: reference(order.key),
      chain: 'ethereum', asset: 'USDT', decimals: 6, asked: '27.95', amount: '27.950001', amount_raw: '27950001', status: 'pending' };
    const api = { createInvoice: () => invoice, getInvoice: () => invoice };
    const pending = await checkout(api, order);
    invoice.status = 'paid';
    invoice.paid = invoice.amount_raw;
    return [pending, await checkout(api, order)];
  }
  const { CRYPTANIO_API_KEY: token, CRYPTANIO_PROJECT_ID: project, CRYPTANIO_IDEMPOTENCY_KEY: key } = env;
  if (args.length !== 1 || args[0] !== '--sandbox' || !/^ck_test_[\w-]+$/.test(token)) {
    throw new Error('Use --sandbox with a test key');
  }
  const api = new Cryptanio(token);
  const health = await api.getHealth();
  if (health.status !== 'ok' || !Array.isArray(health.capabilities) || !health.capabilities.includes('sandbox_v1')) throw new Error('Sandbox unavailable');
  return [await checkout(api, { project, key, cart })];
}

if (import.meta.main) {
  try { console.table(await run(process.argv.slice(2), process.env)); }
  catch {
    console.error('Check Sandbox, project, order key and USDT on Ethereum. Retry the same order with the same key.');
    process.exitCode = 1;
  }
}
