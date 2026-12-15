# Cryptanio · Rust

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Inicio](../../README.es.md) · [Inicio rápido](../../docs/es/quick-start.md) · [Referencia de la API](../../docs/es/api.md) · [Ejemplos](../../examples/README.es.md)

**Requisitos**  Rust 2021, Cargo, reqwest 0.12, serde_json 1

## Inicio rápido

Llama a `GET /v1/health` sin clave para consultar el estado y las funciones disponibles de la API sin crear datos.

## Ejecutar desde la raíz del repositorio

```sh
cargo run --locked --manifest-path clients/rust/Cargo.toml --example health
```

[health.rs](health.rs)

## Integración en tu aplicación

Usa la dependencia local de Cargo indicada abajo. El cliente es bloqueante. En aplicaciones asíncronas usa un hilo de trabajo.

[`cryptanio.rs`](cryptanio.rs) · [`Cargo.toml`](Cargo.toml) · [`Cargo.lock`](Cargo.lock)

```toml
[dependencies]
cryptanio = { path = "../api-clients/clients/rust" }
```

## Consultar los últimos eventos

Define `CRYPTANIO_API_KEY` y `CRYPTANIO_PROJECT_ID` en tu servidor. La clave debe tener permiso de lectura de `events` en ese proyecto. El ejemplo solicita hasta 25 eventos.

```rust
use cryptanio::Cryptanio;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api = Cryptanio::new(std::env::var("CRYPTANIO_API_KEY")?)?;
    let project = std::env::var("CRYPTANIO_PROJECT_ID")?;
    let _page = api.list_events(&[("project", &project), ("limit", "25")])?;
    Ok(())
}
```

[Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md) · [Errores y reintentos seguros](../../docs/es/errors.md) · [Redes y límites](../../docs/es/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Referencia de la API · v1

| Rust | HTTP |
| --- | --- |
| `create_watch` | [POST /v1/watches](https://cryptanio.com/es/docs/reference/create-watch/) |
| `list_watches` | [GET /v1/watches](https://cryptanio.com/es/docs/reference/list-watches/) |
| `get_watch` | [GET /v1/watches/{id}](https://cryptanio.com/es/docs/reference/get-watch/) |
| `delete_watch` | [DELETE /v1/watches/{id}](https://cryptanio.com/es/docs/reference/delete-watch/) |
| `list_events` | [GET /v1/events](https://cryptanio.com/es/docs/reference/list-events/) |
| `list_payments` | [GET /v1/payments](https://cryptanio.com/es/docs/reference/list-payments/) |
| `create_invoice` | [POST /v1/invoices](https://cryptanio.com/es/docs/reference/create-invoice/) |
| `list_invoices` | [GET /v1/invoices](https://cryptanio.com/es/docs/reference/list-invoices/) |
| `get_invoice` | [GET /v1/invoices/{id}](https://cryptanio.com/es/docs/reference/get-invoice/) |
| `cancel_invoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/es/docs/reference/cancel-invoice/) |
| `create_endpoint` | [POST /v1/endpoints](https://cryptanio.com/es/docs/reference/create-endpoint/) |
| `list_endpoints` | [GET /v1/endpoints](https://cryptanio.com/es/docs/reference/list-endpoints/) |
| `delete_endpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/es/docs/reference/delete-endpoint/) |
| `stream_events` | [GET /v1/stream](https://cryptanio.com/es/docs/reference/stream-events/) |
| `get_health` | [GET /v1/health](https://cryptanio.com/es/docs/reference/get-health/) |
| `list_chains` | [GET /v1/chains](https://cryptanio.com/es/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/es/docs/reference/simulate/) |

## Pruebas locales

Las pruebas usan un servidor HTTP local y datos ficticios. No necesitas una cuenta de Cryptanio ni una clave de API.

```sh
bash tests/run.sh rust
```

[Cómo contribuir](../../CONTRIBUTING.es.md)
