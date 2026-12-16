# 決済イベントをリアルタイムで表示する

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ガイド一覧](../README.ja.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API リファレンス](../../docs/ja/api.md)

Server-Sent Events（SSE）を使ってダッシュボードのサーバーから `GET /v1/stream` に接続します。出力するのはイベントの ID と種類だけです。Bearer キーをブラウザーのコードや URL に含めないでください。

## ローカルで実行する

Node.js 18 以降を使い、リポジトリのルートで次の 2 つのコマンドを実行します。デモとテストには追加パッケージ、API キー、ネットワーク接続は不要です。

```sh
node guides/realtime-events/main.mjs
node --test guides/realtime-events/main.test.mjs
```

デモではイベント `201` の `payment.pending`、イベント `202` の `payment.confirmed`、最後に `{"received":2}` が表示されます。UTF-8 の 1 文字を意図的に 2 つのチャンクに分けています。

## コードの仕組み

`streamEvents()` はバイト列を返します。1 つのチャンクに文字の一部だけが入っていることも、複数のメッセージが入っていることもあります。`consume` は同じ `TextDecoder` を使い続け、LF、CR、CRLF を区別して読み取り、複数の `data:` 行を改行でつなぎます。空行が来て初めて 1 件の記録が完成します。

接続を維持するためのコメントは読み飛ばし、`event: payment` の JSON を解析します。データ形式は `StreamEvent` です。`payment` オブジェクトがない場合もあるため、変化の種類は `event_type` で確認します。

## Sandbox で試す

`CRYPTANIO_API_KEY` はサーバーで管理してください。この例で使えるのは `ck_test_…` キーだけです。`GET /v1/health` の応答に `sandbox_v1` があることを確認してからキーを送信します。

テスト対象のプロジェクトでキーに `stream` 権限を付与します。先に受信を開始し、その後、管理画面から同じプロジェクトで支払いをシミュレートしてください。

```sh
node guides/realtime-events/main.mjs --sandbox
```

3 件のメッセージを受け取るか、受信開始から 60 秒が経過するか、Ctrl+C を押すと終了します。コールバックで `false` を返すこともできます。終了時に読み取りをキャンセルしてストリームのロックを解放します。件数が 0 なら、セッション中に条件に合う完全な記録が届かなかったという意味です。

**テスト用のアドレスには絶対に送金しないでください。Sandbox の通知が実際の受信者に届くことがあります。**

## 制限とトラブルシューティング

JSON や UTF-8 が不正な場合や、メッセージがこの例の上限である 65,536 文字を超えた場合は受信を中止します。最後の未完成の記録は破棄します。HTTP `403` が返った場合は権限を確認してください。自動再接続は行いません。`retry: 5000` は 5 秒待つことを推奨しています。`Last-Event-ID` による再送はありません。切断時は `listEvents` で取得できる履歴を照合し、`event_id` で重複を除いてください。商品の引き渡し前には別途請求書の状態を確認します。

[認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md) · [エラーと再試行](../../docs/ja/errors.md)

[Cryptanio Wiki · トランザクションの承認とは](https://cryptanio.com/ja/wiki/transaction-no-shonin/)
