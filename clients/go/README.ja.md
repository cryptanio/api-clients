# Cryptanio · Go

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ホーム](../../README.ja.md) · [クイックスタート](../../docs/ja/quick-start.md) · [API リファレンス](../../docs/ja/api.md) · [使用例](../../examples/README.ja.md)

**動作要件**  Go 1.22+

## クイックスタート

キーなしで `GET /v1/health` を呼び出すと、データを作成せずに API の状態と利用可能な機能を確認できます。

## リポジトリのルートで実行

```sh
(cd clients/go && go run ./cmd/health)
```

[cmd/health/main.go](cmd/health/main.go)

## アプリケーションへの組み込み

Go モジュールの `cryptanio/` サブディレクトリに `cryptanio.go` をコピーします。`example.com/shop` は実際のモジュールパスに置き換えます。

[`cryptanio.go`](cryptanio.go)

## 最近のイベントを取得する

サーバーで `CRYPTANIO_API_KEY` と `CRYPTANIO_PROJECT_ID` を設定します。このプロジェクトの `events` 読み取り権限が必要です。以下の例では最大 25 件のイベントを取得します。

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

[認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md) · [エラーと安全な再試行](../../docs/ja/errors.md) · [ネットワークと制限](../../docs/ja/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API リファレンス · v1

| Go | HTTP |
| --- | --- |
| `CreateWatch` | [POST /v1/watches](https://cryptanio.com/ja/docs/reference/create-watch/) |
| `ListWatches` | [GET /v1/watches](https://cryptanio.com/ja/docs/reference/list-watches/) |
| `GetWatch` | [GET /v1/watches/{id}](https://cryptanio.com/ja/docs/reference/get-watch/) |
| `DeleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/ja/docs/reference/delete-watch/) |
| `ListEvents` | [GET /v1/events](https://cryptanio.com/ja/docs/reference/list-events/) |
| `ListPayments` | [GET /v1/payments](https://cryptanio.com/ja/docs/reference/list-payments/) |
| `CreateInvoice` | [POST /v1/invoices](https://cryptanio.com/ja/docs/reference/create-invoice/) |
| `ListInvoices` | [GET /v1/invoices](https://cryptanio.com/ja/docs/reference/list-invoices/) |
| `GetInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/ja/docs/reference/get-invoice/) |
| `CancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ja/docs/reference/cancel-invoice/) |
| `CreateEndpoint` | [POST /v1/endpoints](https://cryptanio.com/ja/docs/reference/create-endpoint/) |
| `ListEndpoints` | [GET /v1/endpoints](https://cryptanio.com/ja/docs/reference/list-endpoints/) |
| `DeleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/ja/docs/reference/delete-endpoint/) |
| `StreamEvents` | [GET /v1/stream](https://cryptanio.com/ja/docs/reference/stream-events/) |
| `GetHealth` | [GET /v1/health](https://cryptanio.com/ja/docs/reference/get-health/) |
| `ListChains` | [GET /v1/chains](https://cryptanio.com/ja/docs/reference/list-chains/) |
| `Simulate` | [POST /v1/simulate](https://cryptanio.com/ja/docs/reference/simulate/) |

## ローカルテスト

ローカル HTTP サーバーと架空のデータを使うテストです。Cryptanio のアカウントや API キーは不要です。

```sh
bash tests/run.sh go
```

[開発に参加する](../../CONTRIBUTING.ja.md)
