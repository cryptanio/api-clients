# Confirm an order once with a signed webhook

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guides](../README.md) · [Code](server.mjs) · [Tests](server.test.mjs) · [Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md) · [Webhooks](../../docs/webhooks.md) · [Signature verifier](../../examples/webhooks/webhook-node.mjs)

An online store receives the same payment notification twice. This handler checks the signature and the current invoice, then records one test credit in SQLite. It accepts one preconfigured Sandbox order. It cannot credit a real account or trigger shipping.

## Try a duplicate and a modified request

Run from the repository root with Node.js 24 and its built-in `node:sqlite`. No packages or keys are required. The demo runs in memory. Tests also exercise the HTTP listener on a local port.

```sh
node guides/webhook-order-confirmation/server.mjs
node --test guides/webhook-order-confirmation/server.test.mjs
```

Expected results are `200 credited`, `200 duplicate`, `401 invalid` and `Sandbox credits: 1`. Adding even a space to the signed body invalidates the signature.

## Connect Sandbox

1. Create a test invoice with a unique `reference` in a Payments project. Save its project, invoice ID and reference on your server. Never take these values from a browser redirect.
2. Configure a separate Sandbox webhook for that project. Use an HTTPS address on port 443 and forward `POST /webhook` to `127.0.0.1:8787` without changing the body or signature headers. Save the secret shown at registration.
3. Set `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` and `CRYPTANIO_ORDER_REF` from the saved order. Use 1–80 letters (A–Z, a–z), digits, underscores or hyphens. Set `CRYPTANIO_API_KEY` to a `ck_test_…` key that can read invoices, and `CRYPTANIO_WEBHOOK_SECRET` to the webhook secret.
4. Set `CRYPTANIO_ORDER_DB` to an absolute path for a dedicated SQLite file in a private, writable directory outside the repository.

```sh
node guides/webhook-order-confirmation/server.mjs --sandbox
```

Wait for `Listening`. In your account, simulate a confirmed payment for the invoice. Configured recipients may receive real test messages. Retry the same delivery and check that the `sandbox_credits` table still contains one row. Keep the same database across restarts. Stop with Ctrl+C.

## What the handler checks

The signature covers the timestamp and the original bytes. The handler allows 300 seconds of clock skew and accepts bodies up to 64 KiB. Only an incoming `payment.confirmed` for the expected project and invoice can trigger an API lookup. The stored reference must match. The invoice must be `paid` in Sandbox with no decision pending.

One insert records the event and the credit together. Unique constraints on the event, invoice and order within the project prevent double credit even during concurrent delivery.

## Troubleshooting

- `401` — check the secret, clock and unmodified request. `413` means the body is too large.
- `204` — the handler ignored an unrelated event. `409` indicates an invoice mismatch.
- `200 review` — inspect the invoice manually. `503` means the API or database failed and the delivery can be retried.

This example handles confirmation only. Reconcile rollbacks and partial payments separately before automating fulfillment.

[Cryptanio Wiki · How to automatically confirm order payment through a webhook](https://cryptanio.com/wiki/confirm-orders-with-crypto-payment-webhooks/)
