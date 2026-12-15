# Cryptanio · TypeScript

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ホーム](../../README.ja.md) · [クイックスタート](../../docs/ja/quick-start.md) · [API リファレンス](../../docs/ja/api.md) · [使用例](../../examples/README.ja.md)

**動作要件**  Node.js 24.3+ · TypeScript 5.9+ (`tsc`) · `@types/node`

## クイックスタート

キーなしで `GET /v1/health` を呼び出すと、データを作成せずに API の状態と利用可能な機能を確認できます。

## リポジトリのルートで実行

```sh
node clients/typescript/health.mts
```

[health.mts](health.mts)

## アプリケーションへの組み込み

TypeScript モジュールと型宣言をまとめて配置します。共通の実装を参照するため、Node.js フォルダーは TypeScript フォルダーと同じ階層に置きます。

[`cryptanio.mjs`](cryptanio.mjs) · [`cryptanio.d.mts`](cryptanio.d.mts) · [`../node/cryptanio.mjs`](../node/cryptanio.mjs)

## 最近のイベントを取得する

サーバーで `CRYPTANIO_API_KEY` と `CRYPTANIO_PROJECT_ID` を設定します。このプロジェクトの `events` 読み取り権限が必要です。以下の例では最大 25 件のイベントを取得します。

```ts
import { Cryptanio, type EventList } from './cryptanio.mjs';

const key = process.env.CRYPTANIO_API_KEY;
const project = process.env.CRYPTANIO_PROJECT_ID;
if (!key || !project) throw new Error('Set the API key and project ID');
const api = new Cryptanio(key);
const page: EventList = await api.listEvents({ project, limit: 25 });
```

[認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md) · [エラーと安全な再試行](../../docs/ja/errors.md) · [ネットワークと制限](../../docs/ja/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API リファレンス · v1

| TypeScript | HTTP |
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
bash tests/run.sh typescript
```

[開発に参加する](../../CONTRIBUTING.ja.md)
