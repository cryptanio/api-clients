# 1 つのプロジェクトで複数のウォレットアドレスを監視する

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ガイド一覧](../README.ja.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API リファレンス](../../docs/ja/api.md)

運用ダッシュボード向けに、アドレスごとの入金状況をまとめます。確定した送金が取り消された場合も、各行に最新の変化が表示されます。ウォレット残高は計算しません。

## ローカルで実行する

Node.js 18 以降を使い、リポジトリのルートで次の 2 つのコマンドを実行します。デモとテストには追加パッケージ、API キー、ネットワーク接続は不要です。

```sh
node guides/wallet-monitoring/main.mjs
node --test guides/wallet-monitoring/main.test.mjs
```

監視項目 `102` では 2 件の変化があり、最新のイベントは `payment.rolled_back` です。項目 `101` には `payment.pending` が 1 件あります。

## コードの仕組み

`report` は同じプロジェクトとネットワークを指定し、`listWatches` と `listEvents` を 1 回ずつ呼び出します。有効な監視項目を文字列の ID で管理し、`watch_id` でイベントと関連付けます。同じ送金で状態が 2 回変わると 2 件に数えますが、同一の `event_id` は重複しても 1 件です。

API は新しいイベントから順に返すため、アドレスごとに最初に一致したイベントが `latest` になります。出金や入金情報のない記録は除外します。一致するイベントがないアドレスも `changes: 0` として残ります。

## Sandbox で試す

`CRYPTANIO_API_KEY` はサーバーで管理してください。この例で使えるのは `ck_test_…` キーだけです。`GET /v1/health` の応答に `sandbox_v1` があることを確認してからキーを送信します。

`CRYPTANIO_PROJECT_ID` に監視プロジェクトの ID、`CRYPTANIO_CHAIN` に `ethereum` などのネットワークコードを設定します。キーには `watches` と `events` の読み取り権限を付与します。管理画面でテスト用のアドレスを 2 件追加し、一方への支払いをシミュレートしてください。次のコマンドはデータの取得だけを行います。

```sh
node guides/wallet-monitoring/main.mjs --sandbox
```

API から追加する場合は `watches` の書き込みを許可し、`CRYPTANIO_ADDRESS` を設定して、アドレスごとに `node guides/wallet-monitoring/main.mjs --sandbox add` を 1 回実行します。返された `watch_id` を保存してください。この例ではネットワークのネイティブ通貨を使います。タイムアウトした場合は再試行前に管理画面の一覧を確認します。

**テスト用のアドレスには絶対に送金しないでください。Sandbox の通知が実際の受信者に届くことがあります。**

## 制限とトラブルシューティング

対象のプロジェクトとネットワークから監視項目を最大 100 件、イベントを新しい順に 50 件取得します。`more_watches` または `more_events` が `true` なら、該当する一覧の `next_before` を `before` に指定し、同じ条件で次のページを取得します。結果が空ならネットワークとプロジェクトを、HTTP `403` なら両方の権限とプロジェクトへのアクセス範囲を確認してください。

[認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md) · [エラーと再試行](../../docs/ja/errors.md)

[Cryptanio Wiki · 複数の暗号資産ウォレットを1か所で追跡する方法](https://cryptanio.com/ja/wiki/monitor-multiple-crypto-wallets/)
