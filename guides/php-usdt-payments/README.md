# Accept USDT on Ethereum with PHP

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guides](../README.md) · [API reference](../../docs/api.md) · [Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md) · [Handling errors](../../docs/errors.md)

Issue an invoice for a studio print priced at `12.50 USDT`. The page shows how an Ethereum ERC-20 invoice can request a slightly different amount from the price on the order. The PHP handler checks both amounts.

[public/index.php](public/index.php) · [checkout.php](checkout.php) · [PHP SDK](../../clients/php/README.md) · [Local tests](test_checkout.py)

## Try the checkout offline

Use PHP 8.1 or later with cURL and sessions enabled. The tests also use Python 3.10+ with its standard library. Run these commands from the repository root. Set the document root to `public` so the browser cannot fetch the SDK or server code. No key or external API is needed.

```sh
python3 guides/php-usdt-payments/test_checkout.py
CRYPTANIO_MODE=demo php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

Open `http://127.0.0.1:8052/`. Click **Create test invoice** to see `pending`, then **Simulate payment** and **Check status**. The result stays `paid`. The simulation runs locally. No funds move and nothing ships.

## Follow the invoice through the server

The form sends an action and an anti-forgery token. PHP stores the verified invoice summary in the session. In the demo, `asked` is `12.5`, while `amount` is `12.500001`. A difference of one smallest unit can distinguish two invoices. Clear the session cookie to repeat the demo.

In Sandbox, the server checks `GET /v1/health` for `sandbox_v1` before using the API key. The SDK calls `POST /v1/invoices` once for the order. **Check status** uses `GET /v1/invoices/{id}` with the saved ID. The browser cannot set the amount or mark the order paid.

`units()` pads the fractional part to six places without using floating point. The demo invoice represents `12500001` smallest units. `verifyInvoice()` compares `asked` with the order price, then checks `amount_raw` and the original invoice amount on refresh. Other networks may use different precision.

The server checks the invoice ID, project, order reference, network, asset and `sandbox: true`. It accepts `paid` only when `paid` in smallest units equals `amount_raw`. A partial, late or excess payment needs review. The check also rejects an assigned amount below the price or a paid invoice flagged for review (`needs_decision`).

## Connect to Sandbox

Stop the demo with `Ctrl+C`. Choose a Sandbox payments project with an Ethereum test address for USDT. Set these environment variables on the server only. Keep credentials out of source, URLs and shell history.

- `CRYPTANIO_API_KEY` — A `ck_test_…` key with permission to read and create invoices in this project. Live keys are rejected.
- `CRYPTANIO_PROJECT_ID` — The ID of that Sandbox project, as a string.
- `CRYPTANIO_IDEMPOTENCY_KEY` — A unique operation key for this order, 16–80 ASCII letters, digits, underscores or hyphens. Save it with the request before the first attempt. Use a different key for every new order.

Start the server again with Sandbox explicitly enabled.

```sh
CRYPTANIO_MODE=sandbox php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

Click **Create test invoice**. In your Sandbox account, locate the invoice by ID and simulate a confirmed payment for the full invoice amount. Return to **Check status**. The app never displays a deposit address. **Do not send funds.** Configured Sandbox recipients can receive real notifications.

## If something goes wrong

For `403` or `409` from the form, reload the page before trying again. For `502` or `unverified`, check the project, permissions, test address and invoice in your account. If the creation response was lost, retry with the original request and operation key. A timeout leaves the outcome unknown.

Keep this single-order development server on loopback. A real store needs authenticated users, persistent order records and an atomic check that prevents a second delivery. Sandbox never proves a real payment.

[Cryptanio Wiki · How to accept USDT payments on your website](https://cryptanio.com/wiki/accept-usdt-payments-website/)
