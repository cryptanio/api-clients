# API reference · v1

**English** · [简体中文](zh-CN/api.md) · [Español](es/api.md) · [Português](pt/api.md) · [Deutsch](de/api.md) · [Français](fr/api.md) · [Русский](ru/api.md) · [한국어](ko/api.md) · [日本語](ja/api.md)

[Home](../README.md) · [Quick start](quick-start.md) · [Examples](../examples/README.md)

[Authentication](authentication.md) · [Sandbox](sandbox.md) · [Errors and safe retries](errors.md) · [Networks and limits](limits.md) · [OpenAPI 3.1](../openapi/openapi.json)

| HTTP | Node.js · TypeScript · PHP · Java · Bash | Python · Rust | Go | C# |
| --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/docs/reference/create-watch/) | `createWatch` | `create_watch` | `CreateWatch` | `CreateWatchAsync` |
| [GET /v1/watches](https://cryptanio.com/docs/reference/list-watches/) | `listWatches` | `list_watches` | `ListWatches` | `ListWatchesAsync` |
| [GET /v1/watches/{id}](https://cryptanio.com/docs/reference/get-watch/) | `getWatch` | `get_watch` | `GetWatch` | `GetWatchAsync` |
| [DELETE /v1/watches/{id}](https://cryptanio.com/docs/reference/delete-watch/) | `deleteWatch` | `delete_watch` | `DeleteWatch` | `DeleteWatchAsync` |
| [GET /v1/events](https://cryptanio.com/docs/reference/list-events/) | `listEvents` | `list_events` | `ListEvents` | `ListEventsAsync` |
| [GET /v1/payments](https://cryptanio.com/docs/reference/list-payments/) | `listPayments` | `list_payments` | `ListPayments` | `ListPaymentsAsync` |
| [POST /v1/invoices](https://cryptanio.com/docs/reference/create-invoice/) | `createInvoice` | `create_invoice` | `CreateInvoice` | `CreateInvoiceAsync` |
| [GET /v1/invoices](https://cryptanio.com/docs/reference/list-invoices/) | `listInvoices` | `list_invoices` | `ListInvoices` | `ListInvoicesAsync` |
| [GET /v1/invoices/{id}](https://cryptanio.com/docs/reference/get-invoice/) | `getInvoice` | `get_invoice` | `GetInvoice` | `GetInvoiceAsync` |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/docs/reference/cancel-invoice/) | `cancelInvoice` | `cancel_invoice` | `CancelInvoice` | `CancelInvoiceAsync` |
| [POST /v1/endpoints](https://cryptanio.com/docs/reference/create-endpoint/) | `createEndpoint` | `create_endpoint` | `CreateEndpoint` | `CreateEndpointAsync` |
| [GET /v1/endpoints](https://cryptanio.com/docs/reference/list-endpoints/) | `listEndpoints` | `list_endpoints` | `ListEndpoints` | `ListEndpointsAsync` |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/docs/reference/delete-endpoint/) | `deleteEndpoint` | `delete_endpoint` | `DeleteEndpoint` | `DeleteEndpointAsync` |
| [GET /v1/stream](https://cryptanio.com/docs/reference/stream-events/) | `streamEvents` | `stream_events` | `StreamEvents` | `StreamEventsAsync` |
| [GET /v1/health](https://cryptanio.com/docs/reference/get-health/) | `getHealth` | `get_health` | `GetHealth` | `GetHealthAsync` |
| [GET /v1/chains](https://cryptanio.com/docs/reference/list-chains/) | `listChains` | `list_chains` | `ListChains` | `ListChainsAsync` |
| [POST /v1/simulate](https://cryptanio.com/docs/reference/simulate/) | `simulate` | `simulate` | `Simulate` | `SimulateAsync` |

## Monitoring watches

A watch belongs to one Monitoring project. The same address can be used in multiple projects with independent direction and asset rules. Connect address-book lists and Address Sources in Account; this REST API does not expose their management commands.

The list is ordered by descending ID. If `next_before` is present, pass it as `before` in your next request, keeping the project and filters unchanged. `limit` defaults to 50 and is capped at 200. Store IDs as strings. Removed watches leave the active list; removal here does not delete the address from other projects or the address book.

## Events and history

`/v1/events` returns events available to the key across services; `/v1/payments` is restricted to Payments. Filter by project, address, chain, type, watch_id and tx_id. `before` is an ID cursor, not a date; there is no from/to filter. `next_before` lets you fetch the next page.

Detected event history is available for up to 30 days. This is not an archive of every delivered message: notice and webhook.test messages are not guaranteed to be recoverable through it. REST Event has its own schema, separate from webhooks; additional fields may be added within v1.

## Payment and invoice states

Blockchain payment state and order state are different. payment.pending is detection before sufficient confirmation; payment.confirmed means the network/project confirmation rule was reached; payment.rolled_back reports a reversal. Do not fulfill an order on pending, outgoing debit or simulated events.

| Invoice | Meaning |
| --- | --- |
| pending | Awaiting payment |
| seen | Payment detected, awaiting confirmation |
| partial | Part received; governed by the project's partial-payment policy |
| paid | Payment accepted |
| underpaid | Underpayment needs a decision |
| overpaid | Overpayment needs a decision under the applicable policy |
| late | Payment after expiry needs a decision |
| expired | Payment window expired |
| canceled | Invoice canceled; the record remains readable |

`needs_decision` is present for underpaid, overpaid and late. Resolve these in Account. A reorg and re-inclusion can produce new transitions and a new `payment.revision`; confirmed is not an unconditional guarantee against future changes.

## SSE stream

SSE is for server-side integration and live display; it does not guarantee delivery or replay missed events. Use a server-side HTTP client with the Bearer header. Standard browser EventSource cannot send this header; do not put your API key in browser code or a query string.

Messages use event: payment and their own StreamEvent shape, not webhook v1 or REST Event. Comments begin with a colon; heartbeats arrive approximately every 20 seconds. retry: 5000 is a reconnection hint. After disconnecting, fetch available blockchain event history through events.

[Webhook events](webhooks.md)

## API versions

This reference describes `v1` in release `1.1.3 27`; updated 2026-11-17. Before using new capabilities, check the deployed release through `GET /v1/health`. The documentation version does not confirm deployment.

| Public API | Contract |
| --- | --- |
| `https://api.cryptanio.com` | `/v1` |

Use `/v1` for stable integrations. An unversioned path selects the environment's current stable contract; an unknown `/vN` returns `404`. `X-API-Version` identifies the contract; `X-Server-Version` and `health.version` identify the product release, not a different API contract.

[Download OpenAPI 3.1](https://cryptanio.com/openapi.json)
