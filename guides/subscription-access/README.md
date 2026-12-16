# Grant 30 days of access for a paid invoice

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[All guides](../README.md) · [access.mjs](access.mjs) · [access.test.mjs](access.test.mjs) · [Node.js SDK](../../clients/node/README.md) · [Sandbox](../../docs/sandbox.md)

A reader pays 0.01 ETH for 30 days of access. Your application calculates the expiry date from paid invoices. This example does not debit a wallet automatically. Pay and native Cryptanio subscriptions are unavailable in Sandbox.

## Run locally

Run commands from the repository root. Node.js 24 LTS needs no extra packages. The demos use local data and require no API key.

```sh
node guides/subscription-access/access.mjs
node --test guides/subscription-access/access.test.mjs
```

The first check returns `granted` and the retry returns `duplicate`. The sample payment on January 1 gives access until January 31 at 12:00 UTC. SQLite records each invoice once. Early renewal adds 30 days to the existing expiry. After a lapse, the next period starts at payment time.

## Try Sandbox

Create a Sandbox invoice for 0.01 ETH on Ethereum with a unique `reference` for this billing period. Simulate a confirmed payment. Set `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` and `CRYPTANIO_REFERENCE` from the saved order. Set `CRYPTANIO_API_KEY` to a `ck_test_` key with read access to `invoices`.

```sh
node guides/subscription-access/access.mjs --sandbox
```

The command reads the invoice twice. It requires `paid` status, no pending decision and an exact match between `paid` and `amount_raw`. A `hold` result grants no time. On error, verify the order, amount and UTC clock. The demo ledger is in memory. In your application, keep a persistent database and bind each order to its account on the server.

**Keep secrets on your server. Never transfer funds to a test address. Sandbox notifications can reach real recipients.**

[Cryptanio Wiki · How to accept cryptocurrency payments for subscriptions](https://cryptanio.com/wiki/accept-cryptocurrency-subscription-payments/)
