# Test a payment before and after invoice expiry

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[All guides](../README.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API reference](../../docs/api.md)

Check how your order system handles a payment that arrives on time and one that arrives after the deadline. Each scenario uses its own fixed-amount invoice. The simulation creates no blockchain transaction.

## Run locally

Use Node.js 18 or later. Run both commands from the repository root. No packages, API key or network access are needed for the demo or tests.

```sh
node guides/sandbox-payments/main.mjs
node --test guides/sandbox-payments/main.test.mjs
```

Invoice `301` goes from `seen` to `paid`. Invoice `302` ends with `current_status: "late"` and `needs_decision: true`. These are sample results. In your project, the late-payment policy determines the outcome.

## What the code does

After `createInvoice` the code checks the project, invoice ID and `sandbox` flag. It calls `simulate` with `payment.pending` and saves the returned `transaction_id`. Passing that same ID to `payment.confirmed` continues the payment. Omitting it would start a second one.

Each write has a distinct `Idempotency-Key` derived from the run ID, scenario and step. A replay can return a saved response with `replayed: true`. The final `getInvoice` reads the current state independently.

## Run in Sandbox

Keep `CRYPTANIO_API_KEY` on the server. The example accepts only a `ck_test_…` key and checks that `GET /v1/health` reports `sandbox_v1` before sending the key.

Grant write access for `invoices` and `simulation`. Choose a Payments project with a test address. Set `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_CHAIN` (for example `ethereum`) and `CRYPTANIO_AMOUNT` (a string such as `0.01` in the network’s native coin).

Before running, save those values and a unique `CRYPTANIO_RUN_ID` of 16–60 ASCII letters, digits, hyphens or underscores. The command creates an invoice and simulates both steps.

```sh
node guides/sandbox-payments/main.mjs --sandbox
```

To try a late payment, save a fresh run ID and run `node guides/sandbox-payments/main.mjs --sandbox late`. This creates a separate invoice and sends `action: "late"` without a custom time or event type. Check `current_status`. If `needs_decision` is true, review the invoice in Account.

**Never transfer funds to a test address. Sandbox notifications can reach real recipients.**

## Limits and troubleshooting

After a timeout, rerun the same command with the same saved values and run ID. A new ID can create a second invoice. For HTTP `409`, check the original request and address availability. For `429`, wait as directed by `Retry-After`. The example never fulfills an order. Sandbox excludes interactive checkout and subscriptions.

[Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md) · [Errors and retries](../../docs/errors.md)

[Cryptanio Wiki · Why an order stays unpaid after cryptocurrency has been sent](https://cryptanio.com/wiki/order-unpaid-after-crypto-payment/)
