# Authentication

**English** · [简体中文](zh-CN/authentication.md) · [Español](es/authentication.md) · [Português](pt/authentication.md) · [Deutsch](de/authentication.md) · [Français](fr/authentication.md) · [Русский](ru/authentication.md) · [한국어](ko/authentication.md) · [日本語](ja/authentication.md)

[Home](../README.md) · [Quick start](quick-start.md) · [API reference](api.md) · [Examples](../examples/README.md)

Send `Authorization: Bearer <API_KEY>` from your server. Create a Live or Sandbox key in [Account → API keys](https://account.cryptanio.com/api-keys), limited to the projects and operations you need. Use Sandbox mode for integration tests.

A key may allow read-only access, selected operations, one project or service, and selected IP/CIDR ranges. Expiry, pause and revocation also affect access. To rotate a key, create its replacement with appropriate restrictions, switch your integration, then revoke the old key. Never embed keys in browser code, mobile apps or URLs.

| Scope | Purpose |
| --- | --- |
| `watches` | Monitoring |
| `events` | Events and payments |
| `invoices` | Payments invoices |
| `webhooks` | Webhook endpoints |
| `stream` | SSE |
| `simulation` | Simulate a Sandbox payment |

Restrictions apply together, not instead of each other. `401` means the key was not accepted; `403` can mean insufficient permissions or a disallowed IP. An inaccessible resource may return `404`. See [errors and retries](https://cryptanio.com/docs.html#errors).

Remove keys, webhook secrets, buyer links, account details and transaction data before sharing a report, log or screenshot. Revoke an exposed key immediately.

[Security](../SECURITY.md)
