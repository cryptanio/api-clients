// Node.js 18+. No network by default. Sandbox notifications can reach real recipients.
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { ApiError, Cryptanio } from '../../clients/node/cryptanio.mjs';

const isId = value => typeof value === 'string' && /^(?!ck_)[a-zA-Z0-9_-]+$/.test(value);
const isStatus = value => typeof value === 'string' && /^(?!ck_)[a-z_]+$/.test(value);

function checkInvoice(invoice, project, id) {
  if (invoice?.sandbox !== true || invoice.project_id !== project || !isId(invoice.id)
      || (id && invoice.id !== id) || !isStatus(invoice.status)) {
    throw new Error('Check the Sandbox invoice and project before proceeding.');
  }
}

// Reuse the same saved run ID and order inputs after a timeout. Every write gets its own stable key.
async function exercise(api, scenario, order, runId, pause) {
  const prefix = runId + '_' + scenario + '_';
  const invoice = await api.createInvoice(order, prefix + 'create');
  checkInvoice(invoice, order.project);
  const steps = [];
  async function simulate(step, params) {
    await pause();
    const request = { invoice_id: invoice.id, ...params };
    const result = await api.simulate(request, prefix + step);
    if (result?.invoice_id !== invoice.id || !isStatus(result.invoice_status)
        || typeof result.transaction_id !== 'string' || !/^simulated_[0-9]+$/.test(result.transaction_id)
        || (params.transaction_id && params.transaction_id !== result.transaction_id)
        || typeof result.replayed !== 'boolean') {
      throw new Error('Unexpected simulation result. Inspect the Sandbox invoice.');
    }
    steps.push({ step, invoice_status: result.invoice_status, replayed: result.replayed });
    return result.transaction_id;
  }
  if (scenario === 'late') {
    await simulate('late', { action: 'late' });
  } else {
    const transaction = await simulate('pending', { event_type: 'payment.pending' });
    await simulate('confirmed', { event_type: 'payment.confirmed', transaction_id: transaction });
  }
  // A stored replay describes the earlier response. Read the current state independently.
  await pause();
  const current = await api.getInvoice(invoice.id);
  checkInvoice(current, order.project, invoice.id);
  return { scenario, invoice_id: invoice.id, steps, current_status: current.status,
    needs_decision: current.needs_decision === true };
}

function demo(scenario) {
  const invoice = { id: scenario === 'late' ? '302' : '301', project_id: '42', sandbox: true, status: 'pending' };
  return exercise({
    createInvoice() { return invoice; },
    simulate(body) {
      invoice.status = body.action === 'late' ? 'late' : body.event_type === 'payment.pending' ? 'seen' : 'paid';
      return { invoice_id: invoice.id, invoice_status: invoice.status, replayed: false,
        transaction_id: 'simulated_' + invoice.id };
    },
    getInvoice() { return { ...invoice, needs_decision: invoice.status === 'late' }; },
  }, scenario, { project: '42', chain: 'ethereum', amount: '0.01' }, 'offline_example_001', () => {});
}

export async function run(args, env) {
  if (!args.length) return [await demo('standard'), await demo('late')];
  if (args[0] !== '--sandbox' || (args.length !== 1 && !(args.length === 2 && args[1] === 'late'))) {
    throw new Error('Usage: node guides/sandbox-payments/main.mjs [--sandbox [late]]');
  }
  const { CRYPTANIO_API_KEY: key, CRYPTANIO_RUN_ID: runId, CRYPTANIO_PROJECT_ID: project,
    CRYPTANIO_CHAIN: chain, CRYPTANIO_AMOUNT: amount } = env;
  if (!/^ck_test_[A-Za-z0-9_-]+$/.test(key) || !isId(project) || !isId(chain)
      || !isId(runId) || runId.length < 16 || runId.length > 60
      || !/^(?=.*[1-9])[0-9]+(?:\.[0-9]+)?$/.test(amount)) {
    throw new Error('Check the test key, project, chain, positive decimal amount and saved run ID.');
  }

  const api = new Cryptanio(key);
  const health = await api.getHealth();
  if (health?.status !== 'ok' || !Array.isArray(health.capabilities)
      || !health.capabilities.includes('sandbox_v1')) throw new Error('Sandbox v1 unavailable.');
  return exercise(api, args[1] ?? 'standard', { project, chain, amount }, runId, () => wait(550));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await run(process.argv.slice(2), process.env), null, 2));
  } catch (error) {
    // Do not print the server payload, invoice address or credentials.
    console.error(error instanceof ApiError ? 'API request failed. HTTP ' + error.status : error.message);
    process.exitCode = 1;
  }
}
