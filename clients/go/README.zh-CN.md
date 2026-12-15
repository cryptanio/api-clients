# Cryptanio · Go

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[首页](../../README.zh-CN.md) · [快速入门](../../docs/zh-CN/quick-start.md) · [API 参考](../../docs/zh-CN/api.md) · [示例](../../examples/README.zh-CN.md)

**环境要求**  Go 1.22+

## 快速入门

无需密钥即可调用 `GET /v1/health`。它只读取当前 API 状态和可用功能，不会创建数据。

## 在仓库根目录运行

```sh
(cd clients/go && go run ./cmd/health)
```

[cmd/health/main.go](cmd/health/main.go)

## 添加到应用程序

将 `cryptanio.go` 复制到 Go 模块下的 `cryptanio/` 目录。把 `example.com/shop` 替换为模块路径。

[`cryptanio.go`](cryptanio.go)

## 读取最近的事件

在服务器上设置 `CRYPTANIO_API_KEY` 和 `CRYPTANIO_PROJECT_ID`。密钥需有该项目的 `events` 读取权限。此示例最多请求 25 个事件。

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

[身份验证](../../docs/zh-CN/authentication.md) · [Sandbox](../../docs/zh-CN/sandbox.md) · [错误与安全重试](../../docs/zh-CN/errors.md) · [网络与限制](../../docs/zh-CN/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API 参考 · v1

| Go | HTTP |
| --- | --- |
| `CreateWatch` | [POST /v1/watches](https://cryptanio.com/zh/docs/reference/create-watch/) |
| `ListWatches` | [GET /v1/watches](https://cryptanio.com/zh/docs/reference/list-watches/) |
| `GetWatch` | [GET /v1/watches/{id}](https://cryptanio.com/zh/docs/reference/get-watch/) |
| `DeleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/zh/docs/reference/delete-watch/) |
| `ListEvents` | [GET /v1/events](https://cryptanio.com/zh/docs/reference/list-events/) |
| `ListPayments` | [GET /v1/payments](https://cryptanio.com/zh/docs/reference/list-payments/) |
| `CreateInvoice` | [POST /v1/invoices](https://cryptanio.com/zh/docs/reference/create-invoice/) |
| `ListInvoices` | [GET /v1/invoices](https://cryptanio.com/zh/docs/reference/list-invoices/) |
| `GetInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/zh/docs/reference/get-invoice/) |
| `CancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/zh/docs/reference/cancel-invoice/) |
| `CreateEndpoint` | [POST /v1/endpoints](https://cryptanio.com/zh/docs/reference/create-endpoint/) |
| `ListEndpoints` | [GET /v1/endpoints](https://cryptanio.com/zh/docs/reference/list-endpoints/) |
| `DeleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/zh/docs/reference/delete-endpoint/) |
| `StreamEvents` | [GET /v1/stream](https://cryptanio.com/zh/docs/reference/stream-events/) |
| `GetHealth` | [GET /v1/health](https://cryptanio.com/zh/docs/reference/get-health/) |
| `ListChains` | [GET /v1/chains](https://cryptanio.com/zh/docs/reference/list-chains/) |
| `Simulate` | [POST /v1/simulate](https://cryptanio.com/zh/docs/reference/simulate/) |

## 本地测试

测试使用本地 HTTP 服务器和模拟数据，无需 Cryptanio 账号或 API 密钥。

```sh
bash tests/run.sh go
```

[参与贡献](../../CONTRIBUTING.zh-CN.md)
