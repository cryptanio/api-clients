# Accept an ETH payment with Python and Flask

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guides](../README.md) · [API reference](../../docs/api.md) · [Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md) · [Handling errors](../../docs/errors.md)

Build the checkout for a workshop pass priced at `0.01 ETH`. Flask creates the invoice, stores its ID on the server and checks whether the payment matches the order. You can follow the entire flow without a wallet.

[app.py](app.py) · [checkout.html](templates/checkout.html) · [requirements.txt](requirements.txt) · [Python SDK](../../clients/python/README.md) · [Local tests](test_app.py)

## Try the checkout offline

Use Python 3.10 or later. Run these commands from the repository root in a POSIX shell. The first installation downloads Flask 3.1.3 and its dependencies. The tests and demo need no key or external API.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 guides/python-crypto-payments/test_app.py
CRYPTANIO_MODE=demo python3 guides/python-crypto-payments/app.py
```

Open `http://127.0.0.1:5051/`. Click **Create test invoice** to see `pending`, then **Simulate payment** and **Check status**. The result stays `paid`. The simulation runs locally. No funds move and nothing ships.

## Follow the invoice through the server

The form sends an action and an anti-forgery token. Flask chooses the price, asset and network. The single order lives in server memory, shared across tabs and browsers. Restart the process to reset the offline demo.

In Sandbox, the server checks `GET /v1/health` for `sandbox_v1` before using the API key. The SDK calls `POST /v1/invoices` once for the order. **Check status** uses `GET /v1/invoices/{id}` with the saved ID. The browser cannot set the amount or mark the order paid.

`wei()` converts ETH strings to whole wei by padding the fraction to 18 places. `verify()` compares `asked` with the order price and `amount_raw` with the invoice amount. The amount assigned on creation must stay the same on refresh.

The server checks the invoice ID, project, order reference, network, asset and `sandbox: true`. It accepts `paid` only when `paid` in smallest units equals `amount_raw`. A partial, late or excess payment needs review. The check also rejects an assigned amount below the price or a paid invoice flagged for review (`needs_decision`).

## Connect to Sandbox

Stop the demo with `Ctrl+C`. Choose a Sandbox payments project with an Ethereum test address for ETH. Set these environment variables on the server only. Keep credentials out of source, URLs and shell history.

- `CRYPTANIO_API_KEY` — A `ck_test_…` key with permission to read and create invoices in this project. Live keys are rejected.
- `CRYPTANIO_PROJECT_ID` — The ID of that Sandbox project, as a string.
- `CRYPTANIO_IDEMPOTENCY_KEY` — A unique operation key for this order, 16–80 ASCII letters, digits, underscores or hyphens. Save it with the request before the first attempt. Use a different key for every new order.

Start the server again with Sandbox explicitly enabled.

```sh
CRYPTANIO_MODE=sandbox python3 guides/python-crypto-payments/app.py
```

Click **Create test invoice**. In your Sandbox account, locate the invoice by ID and simulate a confirmed payment for the full invoice amount. Return to **Check status**. The app never displays a deposit address. **Do not send funds.** Configured Sandbox recipients can receive real notifications.

## If something goes wrong

For `403` or `409` from the form, reload the page before trying again. For `502` or `unverified`, check the project, permissions, test address and invoice in your account. If the creation response was lost, retry with the original request and operation key. A timeout leaves the outcome unknown.

Keep this single-order development server on loopback. A real store needs authenticated users, persistent order records and an atomic check that prevents a second delivery. Sandbox never proves a real payment.

[Cryptanio Wiki · What is an invoice](https://cryptanio.com/wiki/what-is-an-invoice/)
