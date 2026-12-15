// Import these functions into a server application. Importing this file sends no requests.
// Pass a Cryptanio instance with permissions for the specific project and operation.
export function watchAddress(api, project, chain, address) {
  return api.createWatch({ project, chain, address, asset: 'native' });
}

// Live only. Persist the order, its body and the operation key before calling.
// Retry the same order with that same body and key if the response was lost.
export async function startCheckout(api, { project, reference, usd }, operationKey) {
  if (!project || !reference || typeof usd !== 'string' || !/^\d+(\.\d+)?$/.test(usd)) {
    throw new Error('Provide the project, reference and a decimal string');
  }
  const invoice = await api.createInvoice({
    project, reference, invoice_currency: 'USD', invoice_amount: usd,
  }, operationKey);
  if (invoice?.sandbox !== false || !invoice.id || !invoice.checkout_url?.startsWith('https://')) {
    throw new Error('Check the invoice before sharing a payment link');
  }
  // Associate this ID with the order in your database. Only the payer should see this URL.
  return { invoiceId: invoice.id, checkoutUrl: invoice.checkout_url };
}

// The expected values must come from your server's saved order, never from a browser redirect.
// Commit fulfillment exactly once in your own database after checking the result.
export async function hasPaid(api, { project, invoiceId, reference }) {
  if (!project || !invoiceId || !reference) return false;
  const invoice = await api.getInvoice(invoiceId);
  return invoice?.sandbox === false && invoice.project_id === project && invoice.id === invoiceId
    && invoice.reference === reference && invoice.status === 'paid' && !invoice.needs_decision;
}

// Pass raw bytes to an SSE parser. A chunk can contain partial or multiple events.
// Return false from consume to stop, e.g. when a dashboard closes.
export async function readStream(api, consume) {
  const reader = (await api.streamEvents()).getReader();
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done || await consume(value) === false) break;
    }
  } finally {
    await reader.cancel();
    reader.releaseLock();
  }
}
