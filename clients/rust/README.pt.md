# Cryptanio · Rust

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Início](../../README.pt.md) · [Início rápido](../../docs/pt/quick-start.md) · [Referência da API](../../docs/pt/api.md) · [Exemplos](../../examples/README.pt.md)

**Requisitos**  Rust 2021, Cargo, reqwest 0.12, serde_json 1

## Início rápido

Consulte `GET /v1/health` sem chave para verificar o estado da API e os recursos disponíveis sem criar dados.

## Execute na raiz do repositório

```sh
cargo run --locked --manifest-path clients/rust/Cargo.toml --example health
```

[health.rs](health.rs)

## Integração no aplicativo

Use a dependência local do Cargo indicada abaixo. Como o cliente é bloqueante, use uma thread de trabalho em aplicações assíncronas.

[`cryptanio.rs`](cryptanio.rs) · [`Cargo.toml`](Cargo.toml) · [`Cargo.lock`](Cargo.lock)

```toml
[dependencies]
cryptanio = { path = "../api-clients/clients/rust" }
```

## Consultar os eventos recentes

Defina `CRYPTANIO_API_KEY` e `CRYPTANIO_PROJECT_ID` no servidor. A chave precisa de acesso de leitura a `events` nesse projeto. O exemplo solicita até 25 eventos.

```rust
use cryptanio::Cryptanio;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api = Cryptanio::new(std::env::var("CRYPTANIO_API_KEY")?)?;
    let project = std::env::var("CRYPTANIO_PROJECT_ID")?;
    let _page = api.list_events(&[("project", &project), ("limit", "25")])?;
    Ok(())
}
```

[Autenticação](../../docs/pt/authentication.md) · [Sandbox](../../docs/pt/sandbox.md) · [Erros e repetições seguras](../../docs/pt/errors.md) · [Redes e limites](../../docs/pt/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Referência da API · v1

| Rust | HTTP |
| --- | --- |
| `create_watch` | [POST /v1/watches](https://cryptanio.com/pt/docs/reference/create-watch/) |
| `list_watches` | [GET /v1/watches](https://cryptanio.com/pt/docs/reference/list-watches/) |
| `get_watch` | [GET /v1/watches/{id}](https://cryptanio.com/pt/docs/reference/get-watch/) |
| `delete_watch` | [DELETE /v1/watches/{id}](https://cryptanio.com/pt/docs/reference/delete-watch/) |
| `list_events` | [GET /v1/events](https://cryptanio.com/pt/docs/reference/list-events/) |
| `list_payments` | [GET /v1/payments](https://cryptanio.com/pt/docs/reference/list-payments/) |
| `create_invoice` | [POST /v1/invoices](https://cryptanio.com/pt/docs/reference/create-invoice/) |
| `list_invoices` | [GET /v1/invoices](https://cryptanio.com/pt/docs/reference/list-invoices/) |
| `get_invoice` | [GET /v1/invoices/{id}](https://cryptanio.com/pt/docs/reference/get-invoice/) |
| `cancel_invoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/pt/docs/reference/cancel-invoice/) |
| `create_endpoint` | [POST /v1/endpoints](https://cryptanio.com/pt/docs/reference/create-endpoint/) |
| `list_endpoints` | [GET /v1/endpoints](https://cryptanio.com/pt/docs/reference/list-endpoints/) |
| `delete_endpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/pt/docs/reference/delete-endpoint/) |
| `stream_events` | [GET /v1/stream](https://cryptanio.com/pt/docs/reference/stream-events/) |
| `get_health` | [GET /v1/health](https://cryptanio.com/pt/docs/reference/get-health/) |
| `list_chains` | [GET /v1/chains](https://cryptanio.com/pt/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/pt/docs/reference/simulate/) |

## Testes locais

Os testes usam um servidor HTTP local e dados fictícios. Não é preciso ter conta na Cryptanio nem chave de API.

```sh
bash tests/run.sh rust
```

[Como contribuir](../../CONTRIBUTING.pt.md)
