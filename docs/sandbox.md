# Sandbox · v1

**English** · [简体中文](zh-CN/sandbox.md) · [Español](es/sandbox.md) · [Português](pt/sandbox.md) · [Deutsch](de/sandbox.md) · [Français](fr/sandbox.md) · [Русский](ru/sandbox.md) · [한국어](ko/sandbox.md) · [日本語](ja/sandbox.md)

[Home](../README.md) · [Quick start](quick-start.md) · [API reference](api.md) · [Examples](../examples/README.md)

Live and Sandbox use the same API base URL and v1 contract. A test key selects isolated test data. The X-Cryptanio-Mode response header reports the mode. Check health.capabilities for sandbox_v1 first; the documentation version does not prove deployment.

Sandbox lets you test addresses, invoices, events, deliveries, notifications and API keys without a paid service or cryptocurrency transfer. Pay and subscriptions are excluded from this release.

- Open [Sandbox in Account](https://account.cryptanio.com/payments?environment=sandbox) and choose a project. Open the current mode button on the right of the project bar to choose Live or Sandbox. On narrow screens, projects and controls stay on one line; scroll the projects or open the project list.
- In Addresses, add a test address. In Invoices, create a test invoice with a network and amount.
- Before simulating a payment, open Notifications and add a separate webhook or explicitly enable email or Telegram. Live recipients are not inherited. Test messages are sent to the real destinations you select.
- Select Simulate payment beside an address or invoice. In the same open dialog, apply Payment pending, then Confirm payment to continue that transaction. Choose New payment for a separate additional transfer. Then check Events and Deliveries.

The 200 invoices per day are a creation budget, not a concurrency limit. For the same requested amount on one address, at most 20 open invoice slots are available. The returned amount may differ by the smallest units; use the exact amount from the response. Closing an invoice frees its slot; a different test address uses a separate pool.

POST /v1/simulate requires a test write key, simulation scope and Idempotency-Key. Supply exactly one invoice_id or watch_id. Omit transaction_id for a new payment and retain the returned ID to confirm or roll back that transaction. A retry preserves its operation key and body; the next transition uses a new operation key.

## Examples

Use a test key with invoice access and simulation rights. Pick a network with a test address in the project. The sample uses its native asset. Test notifications can reach the real destinations configured in Sandbox.

[Examples](../examples/README.md)

Use amount_raw for underpayment, additional payment or overpayment. A test transaction keeps its amount and asset. The expire and late actions affect only the selected invoice. Expiry creates no event or webhook; a late payment follows normal acceptance rules, so check invoice_status.

Webhooks use HTTPS delivery and the normal signature format with a separate Sandbox secret. Recipients are explicitly configured and never inherited from Live. Test email and Telegram are off by default. Delivery history and replay stay in Sandbox. Replaying a webhook does not create another payment.

Sandbox does not spend Live balances or quotas and does not request blockchain or exchange-rate data. Account limits: 2 requests/s with burst 4, 100 active addresses, 200 invoices and 500 events per UTC day, 200 physical delivery attempts per UTC day. Each delivery has at most 3 attempts and expires after 1 hour or the next UTC midnight, whichever comes first.

Demonstration addresses use normal address formats. Do not send real funds to them. Sandbox provides no wallet balance, payment QR or mainnet payment link.

Test invoice, event, delivery and scenario history is retained for 30 days and may be removed on the next Sandbox operation. Active test addresses remain until you remove them.

Each new delivery reserves all 3 attempts from the daily pool of 200. This allows at most 66 new deliveries per account per UTC day, even when the first attempt succeeds.

[Authentication](authentication.md) · [Errors and safe retries](errors.md) · [Networks and limits](limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
