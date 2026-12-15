# Cryptanio · Rust

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[首页](../../README.zh-CN.md) · [快速入门](../../docs/zh-CN/quick-start.md) · [API 参考](../../docs/zh-CN/api.md) · [示例](../../examples/README.zh-CN.md)

**环境要求**  Rust 2021, Cargo, reqwest 0.12, serde_json 1

## 快速入门

无需密钥即可调用 `GET /v1/health`。它只读取当前 API 状态和可用功能，不会创建数据。

## 在仓库根目录运行

```sh
cargo run --locked --manifest-path clients/rust/Cargo.toml --example health
```

[health.rs](health.rs)

## 添加到应用程序

请使用下面的本地 Cargo 依赖。该客户端使用阻塞调用，异步应用应在工作线程上运行。

[`cryptanio.rs`](cryptanio.rs) · [`Cargo.toml`](Cargo.toml) · [`Cargo.lock`](Cargo.lock)

```toml
[dependencies]
cryptanio = { path = "../api-clients/clients/rust" }
```

## 读取最近的事件

在服务器上设置 `CRYPTANIO_API_KEY` 和 `CRYPTANIO_PROJECT_ID`。密钥需有该项目的 `events` 读取权限。此示例最多请求 25 个事件。

```rust
use cryptanio::Cryptanio;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api = Cryptanio::new(std::env::var("CRYPTANIO_API_KEY")?)?;
    let project = std::env::var("CRYPTANIO_PROJECT_ID")?;
    let _page = api.list_events(&[("project", &project), ("limit", "25")])?;
    Ok(())
}
```

[身份验证](../../docs/zh-CN/authentication.md) · [Sandbox](../../docs/zh-CN/sandbox.md) · [错误与安全重试](../../docs/zh-CN/errors.md) · [网络与限制](../../docs/zh-CN/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API 参考 · v1

| Rust | HTTP |
| --- | --- |
| `create_watch` | [POST /v1/watches](https://cryptanio.com/zh/docs/reference/create-watch/) |
| `list_watches` | [GET /v1/watches](https://cryptanio.com/zh/docs/reference/list-watches/) |
| `get_watch` | [GET /v1/watches/{id}](https://cryptanio.com/zh/docs/reference/get-watch/) |
| `delete_watch` | [DELETE /v1/watches/{id}](https://cryptanio.com/zh/docs/reference/delete-watch/) |
| `list_events` | [GET /v1/events](https://cryptanio.com/zh/docs/reference/list-events/) |
| `list_payments` | [GET /v1/payments](https://cryptanio.com/zh/docs/reference/list-payments/) |
| `create_invoice` | [POST /v1/invoices](https://cryptanio.com/zh/docs/reference/create-invoice/) |
| `list_invoices` | [GET /v1/invoices](https://cryptanio.com/zh/docs/reference/list-invoices/) |
| `get_invoice` | [GET /v1/invoices/{id}](https://cryptanio.com/zh/docs/reference/get-invoice/) |
| `cancel_invoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/zh/docs/reference/cancel-invoice/) |
| `create_endpoint` | [POST /v1/endpoints](https://cryptanio.com/zh/docs/reference/create-endpoint/) |
| `list_endpoints` | [GET /v1/endpoints](https://cryptanio.com/zh/docs/reference/list-endpoints/) |
| `delete_endpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/zh/docs/reference/delete-endpoint/) |
| `stream_events` | [GET /v1/stream](https://cryptanio.com/zh/docs/reference/stream-events/) |
| `get_health` | [GET /v1/health](https://cryptanio.com/zh/docs/reference/get-health/) |
| `list_chains` | [GET /v1/chains](https://cryptanio.com/zh/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/zh/docs/reference/simulate/) |

## 本地测试

测试使用本地 HTTP 服务器和模拟数据，无需 Cryptanio 账号或 API 密钥。

```sh
bash tests/run.sh rust
```

[参与贡献](../../CONTRIBUTING.zh-CN.md)
