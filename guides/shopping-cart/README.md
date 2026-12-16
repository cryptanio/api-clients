# From shopping cart to USDT invoice

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[All guides](../README.md) · [shop.mjs](shop.mjs) · [shop.test.mjs](shop.test.mjs) · [Node.js SDK](../../clients/node/README.md) · [Sandbox](../../docs/sandbox.md)

Two prints at 12.95 USDT and one card at 2.05 USDT go into a single order. The server accepts only product codes and quantities, rejects repeated lines and reads prices from its own catalogue in hundredths of USDT.

## Run locally

Run commands from the repository root. Node.js 24 LTS needs no extra packages. The demos use local data and require no API key.

```sh
node guides/shopping-cart/shop.mjs
node --test guides/shopping-cart/shop.test.mjs
```

Both rows show a total of `27.95`. Show the buyer `toSend`, here `27.950001`. Cryptanio can adjust the payment amount to distinguish invoices. Compare `asked` with the price and `paid` with `amount_raw`. Only the second row is ready for fulfillment. The demo ships nothing.

## Try Sandbox

Save the cart snapshot and a unique `CRYPTANIO_IDEMPOTENCY_KEY` (16–80 letters, digits, underscores or hyphens). Set `CRYPTANIO_PROJECT_ID` and `CRYPTANIO_API_KEY` with a `ck_test_` key that can create and read `invoices`. Enable USDT on Ethereum in the test project.

```sh
node guides/shopping-cart/shop.mjs --sandbox
```

The command creates a test invoice and fetches its current state. Simulate payment in Account. Retry the unchanged order with the same key after a timeout. Save the invoice ID for subsequent status checks. A changed cart requires a new order and key. A mismatch or `needs_decision` blocks automatic fulfillment.

**Keep secrets on your server. Never transfer funds to a test address. Sandbox notifications can reach real recipients.**

[Cryptanio Wiki · How to accept cryptocurrency payments on your website](https://cryptanio.com/wiki/accept-cryptocurrency-payments-on-your-website/)
