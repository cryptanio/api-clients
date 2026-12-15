# Integration guide for AI assistants

**English** · [简体中文](integration.zh-CN.md) · [Español](integration.es.md) · [Português](integration.pt.md) · [Deutsch](integration.de.md) · [Français](integration.fr.md) · [Русский](integration.ru.md) · [한국어](integration.ko.md) · [日本語](integration.ja.md)

[Home](../README.md) · [Quick start](../docs/quick-start.md) · [API reference](../docs/api.md) · [Examples](../examples/README.md)

Use these instructions when adding Cryptanio to a server application.

Start with read-only calls. Ask for explicit permission before creating or modifying resources. Never request a key in chat.

[OpenAPI 3.1](../openapi/openapi.json) · [Docs](https://cryptanio.com/docs.md) · [llms.txt](https://cryptanio.com/docs/llms.txt) · [MCP](https://cryptanio.com/mcp/)

## Authentication

Send `Authorization: Bearer <API_KEY>` from your server. Create a Live or Sandbox key in [Account → API keys](https://account.cryptanio.com/api-keys), limited to the projects and operations you need. Use Sandbox mode for integration tests.

Live and Sandbox use the same API base URL and v1 contract. A test key selects isolated test data. The X-Cryptanio-Mode response header reports the mode. Check health.capabilities for sandbox_v1 first; the documentation version does not prove deployment.

## Payments invoices

For invoice creation and simulation, retry the same body with the same `Idempotency-Key`. Check the resulting state first for other writes.

For an interactive invoice, send the buyer the exact `checkout_url` returned by creation. Links from later reads are view-only.

Check the invoice through the API or a verified webhook. Match the order and payment details before delivering anything.

Show the buyer the returned network, asset, address, `amount` and expiry. When `payment_route` is present, also pass its `kind` and exact string `value`: destination_tag, memo, comment or reference is required to attribute the payment to this invoice. The order's `reference` field is separate.

## Verifying signatures

Verify the HMAC over the original body bytes before JSON parsing, including whitespace and newlines. Freshness checking limits replay but does not replace persistent event_id deduplication. The examples accept only 64-character hex signatures and timestamps within 300 seconds of server time. Use the secret for the specific webhook destination.

Delivery is at least once: an event can arrive more than once. After verifying the signature, deduplicate by `event_id` within your integration. Persist processing and your business change in one database transaction. A tx_id/address/asset key does not replace event_id: it merges different transitions, directions and projects.

[Authentication](../docs/authentication.md) · [Sandbox](../docs/sandbox.md) · [Errors and safe retries](../docs/errors.md) · [Networks and limits](../docs/limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
