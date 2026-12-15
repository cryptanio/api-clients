# Cryptanio · Rust

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[홈](../../README.ko.md) · [빠른 시작](../../docs/ko/quick-start.md) · [API 레퍼런스](../../docs/ko/api.md) · [예제](../../examples/README.ko.md)

**요구 사항**  Rust 2021, Cargo, reqwest 0.12, serde_json 1

## 빠른 시작

키 없이 `GET /v1/health`를 호출하세요. 데이터를 생성하지 않고 현재 API 상태와 지원 기능을 확인할 수 있습니다.

## 저장소 루트에서 실행

```sh
cargo run --locked --manifest-path clients/rust/Cargo.toml --example health
```

[health.rs](health.rs)

## 애플리케이션에 추가하기

아래와 같이 Cargo의 로컬 의존성을 추가하세요. 동기식 클라이언트이므로 비동기 앱에서는 작업 스레드에서 실행하세요.

[`cryptanio.rs`](cryptanio.rs) · [`Cargo.toml`](Cargo.toml) · [`Cargo.lock`](Cargo.lock)

```toml
[dependencies]
cryptanio = { path = "../api-clients/clients/rust" }
```

## 최근 이벤트 조회

서버에 `CRYPTANIO_API_KEY`와 `CRYPTANIO_PROJECT_ID`를 설정하세요. 해당 프로젝트에서 `events` 읽기 권한이 있는 키가 필요합니다. 예제는 이벤트를 최대 25개 요청합니다.

```rust
use cryptanio::Cryptanio;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api = Cryptanio::new(std::env::var("CRYPTANIO_API_KEY")?)?;
    let project = std::env::var("CRYPTANIO_PROJECT_ID")?;
    let _page = api.list_events(&[("project", &project), ("limit", "25")])?;
    Ok(())
}
```

[인증](../../docs/ko/authentication.md) · [Sandbox](../../docs/ko/sandbox.md) · [오류 및 안전한 재시도](../../docs/ko/errors.md) · [네트워크 및 한도](../../docs/ko/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API 레퍼런스 · v1

| Rust | HTTP |
| --- | --- |
| `create_watch` | [POST /v1/watches](https://cryptanio.com/ko/docs/reference/create-watch/) |
| `list_watches` | [GET /v1/watches](https://cryptanio.com/ko/docs/reference/list-watches/) |
| `get_watch` | [GET /v1/watches/{id}](https://cryptanio.com/ko/docs/reference/get-watch/) |
| `delete_watch` | [DELETE /v1/watches/{id}](https://cryptanio.com/ko/docs/reference/delete-watch/) |
| `list_events` | [GET /v1/events](https://cryptanio.com/ko/docs/reference/list-events/) |
| `list_payments` | [GET /v1/payments](https://cryptanio.com/ko/docs/reference/list-payments/) |
| `create_invoice` | [POST /v1/invoices](https://cryptanio.com/ko/docs/reference/create-invoice/) |
| `list_invoices` | [GET /v1/invoices](https://cryptanio.com/ko/docs/reference/list-invoices/) |
| `get_invoice` | [GET /v1/invoices/{id}](https://cryptanio.com/ko/docs/reference/get-invoice/) |
| `cancel_invoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ko/docs/reference/cancel-invoice/) |
| `create_endpoint` | [POST /v1/endpoints](https://cryptanio.com/ko/docs/reference/create-endpoint/) |
| `list_endpoints` | [GET /v1/endpoints](https://cryptanio.com/ko/docs/reference/list-endpoints/) |
| `delete_endpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/ko/docs/reference/delete-endpoint/) |
| `stream_events` | [GET /v1/stream](https://cryptanio.com/ko/docs/reference/stream-events/) |
| `get_health` | [GET /v1/health](https://cryptanio.com/ko/docs/reference/get-health/) |
| `list_chains` | [GET /v1/chains](https://cryptanio.com/ko/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/ko/docs/reference/simulate/) |

## 로컬 테스트

테스트에는 로컬 HTTP 서버와 가상 데이터를 사용합니다. Cryptanio 계정이나 API 키는 필요하지 않습니다.

```sh
bash tests/run.sh rust
```

[기여 방법](../../CONTRIBUTING.ko.md)
