// One private chat, one physical order, Sandbox only. No credentials in the default demo.
import { createHash } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { Cryptanio } from '../../clients/node/cryptanio.mjs';

const stages = new Set(['pending', 'seen', 'paid', 'partial', 'underpaid', 'overpaid', 'late', 'expired', 'canceled']);
const validId = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(value);
const help = 'Sandbox mug · /invoice to create or recover · /simulate to confirm · /status to check. Never send funds.';

export function makeBot(api, project, reference) {
  if (!validId(project) || !validId(reference)) throw new Error('Missing project or unique order reference.');
  // Persist the project and unique order reference outside the bot. The same order
  // always produces the same body and keys, even if the process lost the reply.
  const body = { project, reference, chain: 'ethereum', amount: '0.01' };
  const key = action => createHash('sha256').update(JSON.stringify(['mug', project, reference, action])).digest('hex');
  let invoiceId;

  function check(invoice) {
    if (invoice?.sandbox !== true || invoice.project_id !== project || invoice.reference !== reference ||
        !validId(invoice.id) || (invoiceId && invoice.id !== invoiceId) || !stages.has(invoice.status)) {
      throw new Error('Unexpected invoice. Check the order in your Sandbox account.');
    }
    return invoice;
  }

  return async function reply(command) {
    if (command === '/start') return help;
    if (!['/invoice', '/simulate', '/status'].includes(command)) return null;
    let invoice;
    if (command === '/invoice' && !invoiceId) {
      invoice = check(await api.createInvoice(body, key('create')));
      invoiceId = invoice.id;
    } else {
      if (!invoiceId) return 'Send /invoice first to create or recover this test invoice.';
      invoice = check(await api.getInvoice(invoiceId));
    }
    if (command === '/simulate' && invoice.status === 'pending' && !invoice.needs_decision) {
      await api.simulate({ invoice_id: invoiceId, event_type: 'payment.confirmed' }, key('confirm-' + invoiceId));
      // A successful simulation request alone does not establish the current order status.
      invoice = check(await api.getInvoice(invoiceId));
    }
    const state = invoice.needs_decision ? 'review' : invoice.status;
    return `Sandbox mug · 0.01 ETH (test price) · ${state}. No real payment.`;
  };
}

export function privateCommand(update, userId, startedAt) {
  const m = update.message;
  if (!Number.isSafeInteger(userId) || userId <= 0 || m?.chat?.type !== 'private' ||
      m.chat.id !== userId || m.from?.id !== userId || m.from.is_bot !== false ||
      m.forward_origin || m.via_bot || m.sender_chat || !Number.isSafeInteger(m.date) ||
      m.date < startedAt || typeof m.text !== 'string') return null;
  return m.text.trim();
}

export async function pollOnce(call, reply, userId, startedAt, offset) {
  const updates = await call('getUpdates', { offset, limit: 1, timeout: 25, allowed_updates: ['message'] });
  for (const update of updates) {
    if (!Number.isSafeInteger(update.update_id) || update.update_id < offset) continue;
    const command = privateCommand(update, userId, startedAt);
    if (command) {
      const text = await reply(command);
      if (text) await call('sendMessage', { chat_id: userId, text, protect_content: true });
    }
    offset = update.update_id + 1;
  }
  return offset;
}

function telegram(token) {
  return async (method, payload) => {
    const result = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), redirect: 'error', signal: AbortSignal.timeout(35000)
    });
    if (!result.ok) throw new Error('Telegram request failed.');
    const response = await result.json();
    if (response.ok !== true) throw new Error('Telegram rejected the request.');
    return response.result;
  };
}

async function script(reply) {
  for (const command of ['/invoice', '/simulate']) console.log(command, await reply(command));
}

export async function main(args, env) {
  const mode = args.join(' ');
  if (!args.length) {
    let invoice;
    return script(makeBot({
      createInvoice: async body => (invoice = { ...body, id: 'demo', project_id: body.project, sandbox: true, status: 'pending' }),
      simulate: async () => { invoice.status = 'paid'; },
      getInvoice: async () => invoice
    }, 'sample', 'mug-1'));
  }
  const chat = mode === '--sandbox --telegram';
  if ((!chat && mode !== '--sandbox') || args.length !== (chat ? 2 : 1)) {
    throw new Error('Use --sandbox or --sandbox --telegram.');
  }
  const { CRYPTANIO_API_KEY: key, CRYPTANIO_PROJECT_ID: project, CRYPTANIO_ORDER_REF: ref,
    TELEGRAM_BOT_TOKEN: token, TELEGRAM_USER_ID: user } = env;
  const userId = Number(user);
  if (typeof key !== 'string' || !/^ck_test_[a-zA-Z0-9_-]+$/.test(key)) throw new Error('Sandbox key required.');
  if (chat && (!/^[1-9][0-9]*$/.test(user) || !Number.isSafeInteger(userId) ||
      !/^[0-9]+:[A-Za-z0-9_-]{20,}$/.test(token))) throw new Error('Invalid Telegram settings.');

  const api = new Cryptanio(key, { timeout: 8 });
  const reply = makeBot(api, project, ref);
  const health = await api.getHealth();
  if (health?.status !== 'ok' || !Array.isArray(health.capabilities) || !health.capabilities.includes('sandbox_v1')) {
    throw new Error('Sandbox unavailable.');
  }
  if (!chat) return script(reply);
  const call = telegram(token);
  const startedAt = Math.floor(Date.now() / 1000);
  console.log('Sandbox bot ready. Send /start in the allowed private chat. Ctrl+C stops polling.');
  let offset = 0;
  for (;;) {
    offset = await pollOnce(call, reply, userId, startedAt, offset);
    await wait(1500);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2), process.env).catch(() => {
    // A transport exception may contain the Bot API URL and its token.
    console.error('Stopped. Check flags, test credentials, order and rate limits. Keep the same order reference when retrying.');
    process.exitCode = 1;
  });
}
