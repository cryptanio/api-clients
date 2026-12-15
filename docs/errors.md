# Errors and safe retries

**English** · [简体中文](zh-CN/errors.md) · [Español](es/errors.md) · [Português](pt/errors.md) · [Deutsch](de/errors.md) · [Français](fr/errors.md) · [Русский](ru/errors.md) · [한국어](ko/errors.md) · [日本語](ja/errors.md)

[Home](../README.md) · [Quick start](quick-start.md) · [API reference](api.md) · [Examples](../examples/README.md)

```json
{"error":{"code":"forbidden","message":"this API key is read-only"}}
```

Use HTTP status and error.code for logic, and message for diagnosis. Successful lists have data; a single object is returned directly. Health uses its own status/version schema, including on 503. Do not depend on exact message wording.

| HTTP | Action |
| --- | --- |
| 400 | Correct JSON, formats and parameters; do not retry unchanged |
| 401 | Check key, expiry, pause and revocation |
| 403 | Check scopes, read/write, project, service, IP and account verification |
| 404 | Check ID, key mode and access; restrictions may hide the resource |
| 402 | Monitoring watch limit; check your plan |
| 409 | Conflict, inactive service, occupied pool or limit; inspect code |
| 429 | Respect Retry-After; reduce the account's combined request rate |
| 500 / 503 | Retry with bounded backoff; invoice creation only with the original Idempotency-Key |

For invoice creation and simulation, retry the same body with the same `Idempotency-Key`. Check the resulting state first for other writes.

[Networks and limits](limits.md)
