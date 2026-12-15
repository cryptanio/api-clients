# Cryptanio · Java

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ホーム](../../README.ja.md) · [クイックスタート](../../docs/ja/quick-start.md) · [API リファレンス](../../docs/ja/api.md) · [使用例](../../examples/README.ja.md)

**動作要件**  JDK 17+, Gson 2.13.2

## クイックスタート

キーなしで `GET /v1/health` を呼び出すと、データを作成せずに API の状態と利用可能な機能を確認できます。

## リポジトリのルートで実行

```sh
(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)
```

[Health.java](Health.java)

## アプリケーションへの組み込み

Gson を使ってコンパイルします。ビルドスクリプトが JAR をダウンロードして検証します。try-with-resources でストリームを閉じます。

[`Cryptanio.java`](Cryptanio.java) · [`build.sh`](build.sh)

## 最近のイベントを取得する

サーバーで `CRYPTANIO_API_KEY` と `CRYPTANIO_PROJECT_ID` を設定します。このプロジェクトの `events` 読み取り権限が必要です。以下の例では最大 25 件のイベントを取得します。

```java
import com.cryptanio.Cryptanio;
import java.util.Map;

class Events {
    public static void main(String[] args) {
        var api = new Cryptanio(System.getenv("CRYPTANIO_API_KEY"));
        var page = api.listEvents(Map.of(
            "project", System.getenv("CRYPTANIO_PROJECT_ID"), "limit", 25));
    }
}
```

[認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md) · [エラーと安全な再試行](../../docs/ja/errors.md) · [ネットワークと制限](../../docs/ja/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API リファレンス · v1

| Java | HTTP |
| --- | --- |
| `createWatch` | [POST /v1/watches](https://cryptanio.com/ja/docs/reference/create-watch/) |
| `listWatches` | [GET /v1/watches](https://cryptanio.com/ja/docs/reference/list-watches/) |
| `getWatch` | [GET /v1/watches/{id}](https://cryptanio.com/ja/docs/reference/get-watch/) |
| `deleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/ja/docs/reference/delete-watch/) |
| `listEvents` | [GET /v1/events](https://cryptanio.com/ja/docs/reference/list-events/) |
| `listPayments` | [GET /v1/payments](https://cryptanio.com/ja/docs/reference/list-payments/) |
| `createInvoice` | [POST /v1/invoices](https://cryptanio.com/ja/docs/reference/create-invoice/) |
| `listInvoices` | [GET /v1/invoices](https://cryptanio.com/ja/docs/reference/list-invoices/) |
| `getInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/ja/docs/reference/get-invoice/) |
| `cancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ja/docs/reference/cancel-invoice/) |
| `createEndpoint` | [POST /v1/endpoints](https://cryptanio.com/ja/docs/reference/create-endpoint/) |
| `listEndpoints` | [GET /v1/endpoints](https://cryptanio.com/ja/docs/reference/list-endpoints/) |
| `deleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/ja/docs/reference/delete-endpoint/) |
| `streamEvents` | [GET /v1/stream](https://cryptanio.com/ja/docs/reference/stream-events/) |
| `getHealth` | [GET /v1/health](https://cryptanio.com/ja/docs/reference/get-health/) |
| `listChains` | [GET /v1/chains](https://cryptanio.com/ja/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/ja/docs/reference/simulate/) |

## ローカルテスト

ローカル HTTP サーバーと架空のデータを使うテストです。Cryptanio のアカウントや API キーは不要です。

```sh
bash tests/run.sh java
```

[開発に参加する](../../CONTRIBUTING.ja.md)
