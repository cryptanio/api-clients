// Node.js 18+. Sandbox only. Configured Sandbox recipients may receive real notifications.
// Save each request and its idempotency key before running a write. Retry with both unchanged.
import { pathToFileURL } from 'node:url';
import { ApiError, Cryptanio } from '../clients/node/cryptanio.mjs';

class ExampleError extends Error {}

function required(env, name, format) {
  const value = env[name];
  if (!value || !format.test(value) || /^ck_(live|test)_/.test(value)) {
    throw new ExampleError(`Set ${name} to a valid value.`);
  }
  return value;
}

function validStatus(value) {
  return typeof value === 'string' && /^(?!ck_)[a-z_]+$/.test(value);
}

function invoiceSummary(invoice, expectedId) {
  if (invoice?.sandbox !== true || typeof invoice.id !== 'string'
      || !/^(?!ck_)[A-Za-z0-9_-]+$/.test(invoice.id) || (expectedId && invoice.id !== expectedId)
      || !validStatus(invoice.status)) {
    throw new ExampleError('Expected a Sandbox invoice. Check the invoice in your account.');
  }
  return { invoice_id: invoice.id, invoice_status: invoice.status };
}

export async function sandbox(args, env) {
  const [action] = args;
  if (args.length !== 1 || !['create', 'pending', 'confirmed', 'status'].includes(action)) {
    throw new ExampleError('Usage: node examples/sandbox.mjs create|pending|confirmed|status');
  }
  const key = env.CRYPTANIO_API_KEY;
  if (!/^ck_test_[A-Za-z0-9_-]+$/.test(key)) {
    throw new ExampleError('Set CRYPTANIO_API_KEY to a Sandbox test key.');
  }
  const operation = action === 'status' ? undefined
    : required(env, 'CRYPTANIO_IDEMPOTENCY_KEY', /^[A-Za-z0-9_-]{16,80}$/);
  const id = action === 'create' ? undefined
    : required(env, 'CRYPTANIO_INVOICE_ID', /^[A-Za-z0-9_-]+$/);
  const transaction = action === 'confirmed'
    ? required(env, 'CRYPTANIO_TRANSACTION_ID', /^simulated_[0-9]+$/) : undefined;
  const order = action === 'create' ? {
    project: required(env, 'CRYPTANIO_PROJECT_ID', /^[A-Za-z0-9_-]+$/),
    chain: required(env, 'CRYPTANIO_CHAIN', /^[A-Za-z0-9_-]+$/),
    amount: required(env, 'CRYPTANIO_AMOUNT', /^(?=.*[1-9])[0-9]+(?:\.[0-9]+)?$/),
  } : undefined;

  // Fixed public origin. getHealth sends no Authorization header.
  const api = new Cryptanio(key);
  const health = await api.getHealth();
  if (health?.status !== 'ok' || !Array.isArray(health.capabilities)
      || !health.capabilities.includes('sandbox_v1')) {
    throw new ExampleError('Sandbox v1 is unavailable. No authenticated request was sent.');
  }
  if (action === 'create') return invoiceSummary(await api.createInvoice(order, operation));

  // Never simulate against an invoice unless its Sandbox flag is explicit.
  const current = invoiceSummary(await api.getInvoice(id), id);
  if (action === 'status') return current;
  const payment = { invoice_id: id, event_type: 'payment.' + action };
  if (transaction) payment.transaction_id = transaction;
  const result = await api.simulate(payment, operation);
  if (result?.invoice_id !== id || typeof result.transaction_id !== 'string'
      || !/^simulated_[0-9]+$/.test(result.transaction_id)
      || (transaction && result.transaction_id !== transaction)
      || !validStatus(result.invoice_status) || typeof result.replayed !== 'boolean') {
    throw new ExampleError('Unexpected simulation result. Check the invoice before retrying.');
  }
  return {
    invoice_id: id, invoice_status: result.invoice_status,
    transaction_id: result.transaction_id, replayed: result.replayed,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await sandbox(process.argv.slice(2), process.env)));
  } catch (error) {
    // Never echo a server error payload, address, checkout link or credential.
    if (error instanceof ExampleError) console.error(error.message);
    else if (error instanceof ApiError && error.status) console.error('Request failed. HTTP', error.status);
    else console.error('Request failed. Check the result before retrying with the same operation key.');
    process.exitCode = 1;
  }
}
