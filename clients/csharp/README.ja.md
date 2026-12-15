# Cryptanio · C#

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ホーム](../../README.ja.md) · [クイックスタート](../../docs/ja/quick-start.md) · [API リファレンス](../../docs/ja/api.md) · [使用例](../../examples/README.ja.md)

**動作要件**  .NET 10

## クイックスタート

キーなしで `GET /v1/health` を呼び出すと、データを作成せずに API の状態と利用可能な機能を確認できます。

## リポジトリのルートで実行

```sh
dotnet run --project clients/csharp/Health.csproj
```

[Health.cs](Health.cs)

## アプリケーションへの組み込み

ファイルを .NET プロジェクトに追加し、await で呼び出しの完了を待ちます。ストリームの読み取りには `await foreach` を使います。

[`CryptanioClient.cs`](CryptanioClient.cs) · [`Health.csproj`](Health.csproj)

## 最近のイベントを取得する

サーバーで `CRYPTANIO_API_KEY` と `CRYPTANIO_PROJECT_ID` を設定します。このプロジェクトの `events` 読み取り権限が必要です。以下の例では最大 25 件のイベントを取得します。

```csharp
using Cryptanio;
using System;
using System.Collections.Generic;

var key = Environment.GetEnvironmentVariable("CRYPTANIO_API_KEY")
    ?? throw new InvalidOperationException("Set CRYPTANIO_API_KEY");
var project = Environment.GetEnvironmentVariable("CRYPTANIO_PROJECT_ID")
    ?? throw new InvalidOperationException("Set CRYPTANIO_PROJECT_ID");
var api = new CryptanioClient(key);
var page = await api.ListEventsAsync(new Dictionary<string, object?> {
    ["project"] = project, ["limit"] = 25
});
```

[認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md) · [エラーと安全な再試行](../../docs/ja/errors.md) · [ネットワークと制限](../../docs/ja/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API リファレンス · v1

| C# | HTTP |
| --- | --- |
| `CreateWatchAsync` | [POST /v1/watches](https://cryptanio.com/ja/docs/reference/create-watch/) |
| `ListWatchesAsync` | [GET /v1/watches](https://cryptanio.com/ja/docs/reference/list-watches/) |
| `GetWatchAsync` | [GET /v1/watches/{id}](https://cryptanio.com/ja/docs/reference/get-watch/) |
| `DeleteWatchAsync` | [DELETE /v1/watches/{id}](https://cryptanio.com/ja/docs/reference/delete-watch/) |
| `ListEventsAsync` | [GET /v1/events](https://cryptanio.com/ja/docs/reference/list-events/) |
| `ListPaymentsAsync` | [GET /v1/payments](https://cryptanio.com/ja/docs/reference/list-payments/) |
| `CreateInvoiceAsync` | [POST /v1/invoices](https://cryptanio.com/ja/docs/reference/create-invoice/) |
| `ListInvoicesAsync` | [GET /v1/invoices](https://cryptanio.com/ja/docs/reference/list-invoices/) |
| `GetInvoiceAsync` | [GET /v1/invoices/{id}](https://cryptanio.com/ja/docs/reference/get-invoice/) |
| `CancelInvoiceAsync` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ja/docs/reference/cancel-invoice/) |
| `CreateEndpointAsync` | [POST /v1/endpoints](https://cryptanio.com/ja/docs/reference/create-endpoint/) |
| `ListEndpointsAsync` | [GET /v1/endpoints](https://cryptanio.com/ja/docs/reference/list-endpoints/) |
| `DeleteEndpointAsync` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/ja/docs/reference/delete-endpoint/) |
| `StreamEventsAsync` | [GET /v1/stream](https://cryptanio.com/ja/docs/reference/stream-events/) |
| `GetHealthAsync` | [GET /v1/health](https://cryptanio.com/ja/docs/reference/get-health/) |
| `ListChainsAsync` | [GET /v1/chains](https://cryptanio.com/ja/docs/reference/list-chains/) |
| `SimulateAsync` | [POST /v1/simulate](https://cryptanio.com/ja/docs/reference/simulate/) |

## ローカルテスト

ローカル HTTP サーバーと架空のデータを使うテストです。Cryptanio のアカウントや API キーは不要です。

```sh
bash tests/run.sh csharp
```

[開発に参加する](../../CONTRIBUTING.ja.md)
