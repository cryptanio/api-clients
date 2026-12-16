# 請求書の期限前と期限後の支払いをテストする

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ガイド一覧](../README.ja.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API リファレンス](../../docs/ja/api.md)

期限内に届いた支払いと遅れて届いた支払いを注文システムがどう扱うか確認します。各シナリオでは別々の定額請求書を使います。シミュレーションでブロックチェーン上の取引は発生しません。

## ローカルで実行する

Node.js 18 以降を使い、リポジトリのルートで次の 2 つのコマンドを実行します。デモとテストには追加パッケージ、API キー、ネットワーク接続は不要です。

```sh
node guides/sandbox-payments/main.mjs
node --test guides/sandbox-payments/main.test.mjs
```

請求書 `301` は `seen` から `paid` に変わります。請求書 `302` の結果は `current_status: "late"`、`needs_decision: true` です。これはデモの例で、実際の結果はプロジェクトの期限後入金の取り扱いによって変わります。

## コードの仕組み

`createInvoice` の後にプロジェクト、請求書 ID、`sandbox` フラグを確認します。次に `payment.pending` を指定して `simulate` を呼び出し、返された `transaction_id` を保存します。この支払いを確定するときは `payment.confirmed` に同じ ID を渡します。省略すると別の支払いが始まります。

書き込みごとに実行 ID、シナリオ、手順を組み合わせて個別の `Idempotency-Key` を作ります。再試行時には `replayed: true` とともに保存済みの応答が返ることがあります。最後に `getInvoice` で現在の状態を改めて確認します。

## Sandbox で試す

`CRYPTANIO_API_KEY` はサーバーで管理してください。この例で使えるのは `ck_test_…` キーだけです。`GET /v1/health` の応答に `sandbox_v1` があることを確認してからキーを送信します。

キーに書き込み権限と `invoices`、`simulation` の権限を付与します。テスト用アドレスのある決済受付プロジェクトを選びます。`CRYPTANIO_PROJECT_ID`、`ethereum` などのネットワークコード `CRYPTANIO_CHAIN`、金額 `CRYPTANIO_AMOUNT` を設定します。金額はネットワークのネイティブ通貨単位で `0.01` のような文字列にします。

開始前にこれらの値と一意の `CRYPTANIO_RUN_ID` を保存します。ID は半角英数字、ハイフン、アンダースコアで 16～60 文字にしてください。次のコマンドで請求書を作成し、2 段階の支払いをシミュレートします。

```sh
node guides/sandbox-payments/main.mjs --sandbox
```

期限後の支払いを試すには新しい実行 ID を保存し、`node guides/sandbox-payments/main.mjs --sandbox late` を実行します。別の請求書を作成し、時刻やイベントの種類を指定せずに `action: "late"` を送信します。`current_status` を確認し、`needs_decision` が `true` なら管理画面で請求書を確認してください。

**テスト用のアドレスには絶対に送金しないでください。Sandbox の通知が実際の受信者に届くことがあります。**

## 制限とトラブルシューティング

タイムアウトしたら、保存した値と実行 ID で同じコマンドを再実行します。ID を変えると請求書がもう 1 枚作成される場合があります。HTTP `409` なら最初のリクエスト内容と利用可能なアドレスを確認し、`429` なら `Retry-After` で指定された時間だけ待ちます。この例では商品の引き渡しは行いません。Sandbox では対話式の決済ページと定期購入は利用できません。

[認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md) · [エラーと再試行](../../docs/ja/errors.md)

[Cryptanio Wiki · 暗号資産を送ったのに注文が未払いのままになる理由](https://cryptanio.com/ja/wiki/crypto-payment-order-unpaid/)
