# Quick start

**English** · [简体中文](zh-CN/quick-start.md) · [Español](es/quick-start.md) · [Português](pt/quick-start.md) · [Deutsch](de/quick-start.md) · [Français](fr/quick-start.md) · [Русский](ru/quick-start.md) · [한국어](ko/quick-start.md) · [日本語](ja/quick-start.md)

[Home](../README.md) · [API reference](api.md) · [Examples](../examples/README.md)

Call `GET /v1/health` without a key. It reads the current API status and capabilities without creating any data.

Pick one command. A first build may download dependencies. The API version and capabilities in the response can change.

## Run from the repository root

| Client | macOS / Linux |
| --- | --- |
| [Python](../clients/python/README.md) | `python3 clients/python/health.py` |
| [Node.js](../clients/node/README.md) | `node clients/node/health.mjs` |
| [TypeScript](../clients/typescript/README.md) | `node clients/typescript/health.mts` |
| [PHP](../clients/php/README.md) | `php clients/php/health.php` |
| [Go](../clients/go/README.md) | `(cd clients/go && go run ./cmd/health)` |
| [Rust](../clients/rust/README.md) | `cargo run --locked --manifest-path clients/rust/Cargo.toml --example health` |
| [Java](../clients/java/README.md) | `(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)` |
| [C#](../clients/csharp/README.md) | `dotnet run --project clients/csharp/Health.csproj` |
| [Bash](../clients/bash/README.md) | `bash clients/bash/cryptanio.sh getHealth` |

## Expected response

```json
{
  "status": "ok",
  "version": "1.1.3 27",
  "capabilities": [
    "sandbox_v1"
  ]
}
```

## Get started

The API is for your server. Configure Live services and address pools in Account, or select Sandbox for integration tests.

- Verify your account. For Live, activate the service you need in [My services](https://account.cryptanio.com/finance/services); Sandbox testing requires no paid service.
- Create an [API key](https://account.cryptanio.com/api-keys) with the minimum permissions and keep it on your server.
- Choose your task: [monitor an address](https://cryptanio.com/docs.html#quickstart), [create an invoice](https://cryptanio.com/docs.html#invoices) or [receive events](https://cryptanio.com/docs.html#webhooks).

Examples use the mode selected by your API key. Live writes may consume service quotas. Keys are never embedded in examples; they are read from environment variables.

[Start with Sandbox without sending cryptocurrency](https://cryptanio.com/docs.html#sandbox)

[Authentication](authentication.md) · [Sandbox](sandbox.md) · [Errors and safe retries](errors.md) · [Networks and limits](limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
