# Webhook events

**English** · [简体中文](zh-CN/webhooks.md) · [Español](es/webhooks.md) · [Português](pt/webhooks.md) · [Deutsch](de/webhooks.md) · [Français](fr/webhooks.md) · [Русский](ru/webhooks.md) · [한국어](ko/webhooks.md) · [日本語](ja/webhooks.md)

[Home](../README.md) · [Quick start](quick-start.md) · [API reference](api.md) · [Examples](../examples/README.md)

## Verifying signatures

Verify the HMAC over the original body bytes before JSON parsing, including whitespace and newlines. Freshness checking limits replay but does not replace persistent event_id deduplication. The examples accept only 64-character hex signatures and timestamps within 300 seconds of server time. Use the secret for the specific webhook destination.

[Node.js](../examples/webhooks/webhook-node.mjs) · [Go](../examples/webhooks/webhook-go.go)

Delivery is at least once: an event can arrive more than once. After verifying the signature, deduplicate by `event_id` within your integration. Persist processing and your business change in one database transaction. A tx_id/address/asset key does not replace event_id: it merges different transitions, directions and projects.

Read `event_type` and `event_id` from the signed body. X-Event-Type/X-Event-Id headers are not included in the HMAC; compare them with the body if you use them. Account for project_id, direction and payment.revision when updating a payment. Do not assume delivery order; safely ignore unknown types while retaining them for diagnosis.

| Family | Body |
| --- | --- |
| payment.pending / confirmed / rolled_back | Incoming payment |
| debit.pending / confirmed / rolled_back | Outgoing payment |
| contract.approval / owner_added / owner_removed / threshold_changed / permissions_changed | contract |
| contract.rolled_back | contract |
| asset.unexpected | contract; the asset is not credited as accepted payment |
| account.notice / account.notification / treasury.alarm / subscription.notice | notice.subject, notice.text |
| webhook.test | Control event without a payment |

`schema_version: v1` carries payment, contract or notice according to event type; webhook.test has none. IDs and amounts are strings. amount_raw contains minimal units; amount is a decimal representation. Check networks and assets through chains. Full object schemas are available in [OpenAPI](https://cryptanio.com/openapi.json).

| Header | Meaning |
| --- | --- |
| X-Timestamp | Unix seconds at signing time |
| X-Signature | hex HMAC-SHA256(timestamp + '.' + raw body) |
| X-Event-Id / X-Event-Type | Compare with the signed body |
| X-Attempt | Attempt number starting at 1 |

Return `2xx` after durably accepting the event. Attempt timeout is 10 seconds. Network failures, 408, 425, 429 and 5xx retry for up to 24 hours, with delays from 2 seconds to 15 minutes and jitter; Retry-After is respected. Redirects are not followed. Other 3xx/4xx end the delivery; 410 retires the destination and its backlog.

## Webhook endpoints

Add a public HTTPS URL on port 443 for a specific project. URL credentials, fragments, redirects and non-public destinations are not allowed. Up to 20 endpoints are allowed per account. Each has a separate secret, returned only on first creation; store it on your server.

[Sandbox](sandbox.md)
