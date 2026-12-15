# Cryptanio · Rust

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Home](../../README.md) · [Quick start](../../docs/quick-start.md) · [API reference](../../docs/api.md) · [Examples](../../examples/README.md)

**Requirements**  Rust 2021, Cargo, reqwest 0.12, serde_json 1

## Quick start

Call `GET /v1/health` without a key. It reads the current API status and capabilities without creating any data.

## Run from the repository root

```sh
cargo run --locked --manifest-path clients/rust/Cargo.toml --example health
```

[health.rs](health.rs)

## Add to your application

Use the local Cargo dependency below. This is a blocking client. Run it on a worker thread in async applications.

[`cryptanio.rs`](cryptanio.rs) · [`Cargo.toml`](Cargo.toml) · [`Cargo.lock`](Cargo.lock)

```toml
[dependencies]
cryptanio = { path = "../api-clients/clients/rust" }
```

## Read the latest events

Set `CRYPTANIO_API_KEY` and `CRYPTANIO_PROJECT_ID` on your server. Use a key with `events` read access for this project. The sample requests up to 25 events.

```rust
use cryptanio::Cryptanio;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api = Cryptanio::new(std::env::var("CRYPTANIO_API_KEY")?)?;
    let project = std::env::var("CRYPTANIO_PROJECT_ID")?;
    let _page = api.list_events(&[("project", &project), ("limit", "25")])?;
    Ok(())
}
```

[Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md) · [Errors and safe retries](../../docs/errors.md) · [Networks and limits](../../docs/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API reference · v1

| Rust | HTTP |
| --- | --- |
| `create_watch` | [POST /v1/watches](https://cryptanio.com/docs/reference/create-watch/) |
| `list_watches` | [GET /v1/watches](https://cryptanio.com/docs/reference/list-watches/) |
| `get_watch` | [GET /v1/watches/{id}](https://cryptanio.com/docs/reference/get-watch/) |
| `delete_watch` | [DELETE /v1/watches/{id}](https://cryptanio.com/docs/reference/delete-watch/) |
| `list_events` | [GET /v1/events](https://cryptanio.com/docs/reference/list-events/) |
| `list_payments` | [GET /v1/payments](https://cryptanio.com/docs/reference/list-payments/) |
| `create_invoice` | [POST /v1/invoices](https://cryptanio.com/docs/reference/create-invoice/) |
| `list_invoices` | [GET /v1/invoices](https://cryptanio.com/docs/reference/list-invoices/) |
| `get_invoice` | [GET /v1/invoices/{id}](https://cryptanio.com/docs/reference/get-invoice/) |
| `cancel_invoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/docs/reference/cancel-invoice/) |
| `create_endpoint` | [POST /v1/endpoints](https://cryptanio.com/docs/reference/create-endpoint/) |
| `list_endpoints` | [GET /v1/endpoints](https://cryptanio.com/docs/reference/list-endpoints/) |
| `delete_endpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/docs/reference/delete-endpoint/) |
| `stream_events` | [GET /v1/stream](https://cryptanio.com/docs/reference/stream-events/) |
| `get_health` | [GET /v1/health](https://cryptanio.com/docs/reference/get-health/) |
| `list_chains` | [GET /v1/chains](https://cryptanio.com/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/docs/reference/simulate/) |

## Local tests

These tests use a local HTTP server and synthetic data. No Cryptanio account or API key is needed.

```sh
bash tests/run.sh rust
```

[Contributing](../../CONTRIBUTING.md)
