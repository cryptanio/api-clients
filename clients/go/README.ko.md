# Cryptanio · Go

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[홈](../../README.ko.md) · [빠른 시작](../../docs/ko/quick-start.md) · [API 레퍼런스](../../docs/ko/api.md) · [예제](../../examples/README.ko.md)

**요구 사항**  Go 1.22+

## 빠른 시작

키 없이 `GET /v1/health`를 호출하세요. 데이터를 생성하지 않고 현재 API 상태와 지원 기능을 확인할 수 있습니다.

## 저장소 루트에서 실행

```sh
(cd clients/go && go run ./cmd/health)
```

[cmd/health/main.go](cmd/health/main.go)

## 애플리케이션에 추가하기

Go 모듈의 `cryptanio/` 하위 폴더에 `cryptanio.go`를 복사하고 `example.com/shop`을 모듈 경로로 바꾸세요.

[`cryptanio.go`](cryptanio.go)

## 최근 이벤트 조회

서버에 `CRYPTANIO_API_KEY`와 `CRYPTANIO_PROJECT_ID`를 설정하세요. 해당 프로젝트에서 `events` 읽기 권한이 있는 키가 필요합니다. 예제는 이벤트를 최대 25개 요청합니다.

```go
package main

import (
    "context"
    "log"
    "os"
    "example.com/shop/cryptanio"
)

func main() {
    key, project := os.Getenv("CRYPTANIO_API_KEY"), os.Getenv("CRYPTANIO_PROJECT_ID")
    if key == "" || project == "" { log.Fatal("Set the API key and project ID") }
    api, err := cryptanio.New(key, "", 0)
    if err != nil { log.Fatal(err) }
    page, err := api.ListEvents(context.Background(), map[string]any{
        "project": project, "limit": 25,
    })
    if err != nil { log.Fatal(err) }
    _ = page
}
```

[인증](../../docs/ko/authentication.md) · [Sandbox](../../docs/ko/sandbox.md) · [오류 및 안전한 재시도](../../docs/ko/errors.md) · [네트워크 및 한도](../../docs/ko/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API 레퍼런스 · v1

| Go | HTTP |
| --- | --- |
| `CreateWatch` | [POST /v1/watches](https://cryptanio.com/ko/docs/reference/create-watch/) |
| `ListWatches` | [GET /v1/watches](https://cryptanio.com/ko/docs/reference/list-watches/) |
| `GetWatch` | [GET /v1/watches/{id}](https://cryptanio.com/ko/docs/reference/get-watch/) |
| `DeleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/ko/docs/reference/delete-watch/) |
| `ListEvents` | [GET /v1/events](https://cryptanio.com/ko/docs/reference/list-events/) |
| `ListPayments` | [GET /v1/payments](https://cryptanio.com/ko/docs/reference/list-payments/) |
| `CreateInvoice` | [POST /v1/invoices](https://cryptanio.com/ko/docs/reference/create-invoice/) |
| `ListInvoices` | [GET /v1/invoices](https://cryptanio.com/ko/docs/reference/list-invoices/) |
| `GetInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/ko/docs/reference/get-invoice/) |
| `CancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ko/docs/reference/cancel-invoice/) |
| `CreateEndpoint` | [POST /v1/endpoints](https://cryptanio.com/ko/docs/reference/create-endpoint/) |
| `ListEndpoints` | [GET /v1/endpoints](https://cryptanio.com/ko/docs/reference/list-endpoints/) |
| `DeleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/ko/docs/reference/delete-endpoint/) |
| `StreamEvents` | [GET /v1/stream](https://cryptanio.com/ko/docs/reference/stream-events/) |
| `GetHealth` | [GET /v1/health](https://cryptanio.com/ko/docs/reference/get-health/) |
| `ListChains` | [GET /v1/chains](https://cryptanio.com/ko/docs/reference/list-chains/) |
| `Simulate` | [POST /v1/simulate](https://cryptanio.com/ko/docs/reference/simulate/) |

## 로컬 테스트

테스트에는 로컬 HTTP 서버와 가상 데이터를 사용합니다. Cryptanio 계정이나 API 키는 필요하지 않습니다.

```sh
bash tests/run.sh go
```

[기여 방법](../../CONTRIBUTING.ko.md)
