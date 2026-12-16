<img src="assets/mark.svg" width="64" alt="">

# Cryptanio API clients

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

**Connect your server to [Cryptanio](https://cryptanio.com/) to accept crypto payments, issue invoices and monitor wallet addresses.** Each of the nine clients covers all 17 operations in the public REST API v1, including event streams and Sandbox simulations.

[Quick start](docs/quick-start.md) · [API reference](docs/api.md) · [OpenAPI](openapi/openapi.json) · [Examples](examples/README.md) · [Integration guides](guides/README.md) · [Web documentation](https://cryptanio.com/docs.html)

## Try a request without a key

Run this from the repository root with Python 3.10 or later. No extra packages are required.

```sh
python3 clients/python/health.py
```

The client calls `GET /v1/health` and prints the service status as JSON. Look for `sandbox_v1` in `capabilities` before running a simulation.

## Choose a client

Each guide shows how to set up the client and run the same health check.

| Client | Requirements |
| --- | --- |
| [Python](clients/python/README.md) | Python 3.10+ |
| [Node.js](clients/node/README.md) | Node.js 18+ |
| [TypeScript](clients/typescript/README.md) | Node.js 24.3+ |
| [PHP](clients/php/README.md) | PHP 8.1+, cURL |
| [Go](clients/go/README.md) | Go 1.22+ |
| [Rust](clients/rust/README.md) | Rust 2021, Cargo, reqwest 0.12, serde_json 1 |
| [Java](clients/java/README.md) | JDK 17+, Gson |
| [C#](clients/csharp/README.md) | .NET 10 |
| [Bash](clients/bash/README.md) | Bash 3.2+, curl 8.4+, jq 1.6+ |

## Integration guides

Each guide includes an example you can run without credentials and tests you can repeat locally.

- [Accept an ETH payment with Python and Flask](guides/python-crypto-payments/README.md)
- [Test a Telegram payment bot with a Cryptanio invoice](guides/telegram-payment-bot/README.md)
- [Confirm an order once with a signed webhook](guides/webhook-order-confirmation/README.md)

**[All 10 guides](guides/README.md)**

## Test a payment

1. Create a [test key](docs/authentication.md) with the permissions you need. Keep it on your server. Live and Sandbox share `https://api.cryptanio.com/v1`. A `ck_test_…` key selects Sandbox and a `ck_live_…` key selects Live.
2. In the [Sandbox](docs/sandbox.md), create an invoice with a fixed payment method. Simulate a payment with `POST /v1/simulate` and check the invoice status. **Never send funds to a test address.**
3. Test [webhook delivery](docs/webhooks.md). Verify the signature over the original request body and process each `event_id` only once.

## Before accepting live payments

- **Avoid duplicate invoices.** Save the request body and `Idempotency-Key` before sending the request. After a timeout, retry with the same body and key.
- **Preserve payment details.** Keep amounts as strings. If the API returns `payment_route`, show the required tag, memo, comment or reference exactly as received.
- **Confirm payment on the server.** Check the invoice status before fulfilling an order. A buyer can return from checkout without paying.

## Integration resources

[Errors and retries](docs/errors.md) · [Limits](docs/limits.md) · [FAQ](docs/faq.md) · [AI integration guide](ai/integration.md) · [MCP](https://cryptanio.com/mcp/)

[Contributing and tests](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [Support](https://cryptanio.com/contact/)

© 2026 Cryptanio. The [MIT License](LICENSE) covers the client code, examples and documentation. The [terms of service](https://cryptanio.com/terms/) apply to the Cryptanio service.
