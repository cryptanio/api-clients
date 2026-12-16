// Node.js 18+. With no arguments this example uses only local records.
import { pathToFileURL } from 'node:url';
import { ApiError, Cryptanio } from '../../clients/node/cryptanio.mjs';
import { watchAddress } from '../../examples/integration.mjs';

const transitions = new Set(['payment.pending', 'payment.confirmed', 'payment.rolled_back']);
const isId = id => typeof id === 'string' && /^(?!ck_)[A-Za-z0-9_-]+$/.test(id);

function belongsToProject(watch, project, chain) {
  return watch.sandbox === true && watch.service === 'monitoring' && watch.project_id === project
    && watch.chain === chain && watch.status === 'active' && isId(watch.id);
}

// A bounded activity report. Count changes of state, never add them up as payments.
export async function report(api, project, chain) {
  const watches = await api.listWatches({ project, chain, limit: 100 });
  const rows = new Map();
  for (const watch of watches.data) {
    if (!belongsToProject(watch, project, chain)) continue;
    rows.set(watch.id, { watch_id: watch.id, changes: 0, latest: null });
  }

  const page = await api.listEvents({ project, chain, limit: 50 });
  const seen = new Set();
  for (const event of page.data) {
    const row = rows.get(event.watch_id);
    if (!row || event.chain !== chain || event.sandbox !== true || event.payment?.direction !== 'in'
        || !transitions.has(event.event_type) || !isId(event.event_id) || seen.has(event.event_id)) continue;
    seen.add(event.event_id);
    row.changes++;
    row.latest ??= event.event_type; // The API returns the newest records first.
  }
  return { watches: [...rows.values()], more_watches: !!watches.next_before, more_events: !!page.next_before };
}

function demo() {
  const watches = ['102', '101'].map(id => ({
    id, sandbox: true, project_id: '42', chain: 'ethereum', service: 'monitoring', status: 'active',
  }));
  const event = (id, watch, type) => ({
    event_id: id, watch_id: watch, chain: 'ethereum', sandbox: true, event_type: type,
    payment: { direction: 'in' },
  });
  return report({
    listWatches: () => ({ data: watches }),
    listEvents: () => ({ data: [
      event('23', '102', 'payment.rolled_back'),
      event('22', '102', 'payment.confirmed'),
      event('21', '101', 'payment.pending'),
    ] }),
  }, '42', 'ethereum');
}

export async function run(args, env) {
  if (args.length === 0) return demo();
  const add = args.length === 2 && args[1] === 'add';
  if (args[0] !== '--sandbox' || (args.length !== 1 && !add)) {
    throw new Error('Usage: node guides/wallet-monitoring/main.mjs [--sandbox [add]]');
  }
  const { CRYPTANIO_API_KEY: key, CRYPTANIO_PROJECT_ID: project,
    CRYPTANIO_CHAIN: chain, CRYPTANIO_ADDRESS: address } = env;
  if (!/^ck_test_[A-Za-z0-9_-]+$/.test(key) || !isId(project) || !isId(chain)
      || (add && (!address?.trim() || /^ck_/.test(address)))) {
    throw new Error('Check the test key, project ID, chain and address for add.');
  }
  const api = new Cryptanio(key);
  const health = await api.getHealth();
  if (health?.status !== 'ok' || !Array.isArray(health.capabilities)
      || !health.capabilities.includes('sandbox_v1')) throw new Error('Sandbox v1 unavailable.');

  if (!add) return report(api, project, chain);
  // Do not retry a watch registration automatically after a lost response.
  const watch = await watchAddress(api, project, chain, address);
  if (!belongsToProject(watch, project, chain)) throw new Error('Check the watch in Account.');
  return { watch_id: watch.id };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await run(process.argv.slice(2), process.env), null, 2));
  } catch (error) {
    console.error(error instanceof ApiError ? 'API request failed. HTTP ' + error.status : error.message);
    process.exitCode = 1;
  }
}
