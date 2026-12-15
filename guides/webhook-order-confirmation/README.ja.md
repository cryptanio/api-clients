# 署名付き Webhook で注文の入金を一度だけ記録する

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ガイド一覧](../README.ja.md) · [コード](server.mjs) · [テスト](server.test.mjs) · [認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md) · [Webhook](../../docs/ja/webhooks.md) · [署名の検証](../../examples/webhooks/webhook-node.mjs)

オンラインストアに同じ決済通知が 2 回届いた場合を扱います。サーバーは署名を検証し、請求書の最新状態を取得して、テスト入金を SQLite に一度だけ記録します。対象は事前に設定した 1 件のサンドボックス注文です。実際の残高は変わらず、商品も発送されません。

## 重複したリクエストと改変されたリクエストを試す

リポジトリのルートで Node.js 24 と組み込みの `node:sqlite` モジュールを使って実行します。追加パッケージやキーは不要です。デモはメモリ上で動作し、テストではローカルポートでの HTTP リクエスト受信も確認します。

```sh
node guides/webhook-order-confirmation/server.mjs
node --test guides/webhook-order-confirmation/server.test.mjs
```

`200 credited`、`200 duplicate`、`401 invalid`、`Sandbox credits: 1` の順に表示されます。署名後の本文に空白を 1 つ追加するだけでも署名検証は失敗します。

## サンドボックスに接続する

1. 決済受付プロジェクトで、一意の `reference` を指定してテスト用請求書を作成します。プロジェクト ID、請求書 ID、注文番号をサーバーに保存します。購入者のブラウザの戻り先 URL から取得しないでください。
2. プロジェクトにサンドボックス専用の Webhook を設定します。ポート 443 の公開 HTTPS アドレスを用意し、本文と署名関連のヘッダーを変更せずに `POST /webhook` を `127.0.0.1:8787` に転送します。登録時に表示されるシークレットを保存します。
3. 保存した注文の値を `CRYPTANIO_PROJECT_ID`、`CRYPTANIO_INVOICE_ID`、`CRYPTANIO_ORDER_REF` に設定します。それぞれ半角英数字、アンダースコア、ハイフンで 1～80 文字にします。`CRYPTANIO_API_KEY` には請求書を読み取れる `ck_test_…` キーを、`CRYPTANIO_WEBHOOK_SECRET` には Webhook のシークレットを設定します。
4. `CRYPTANIO_ORDER_DB` に専用の SQLite ファイルの絶対パスを指定します。リポジトリの外にある、アプリケーションが書き込める非公開ディレクトリを使います。

```sh
node guides/webhook-order-confirmation/server.mjs --sandbox
```

`Listening` と表示されたら、管理画面でこの請求書への入金確定をシミュレーションします。登録済みの宛先に実際のテスト通知が届く場合があります。同じ通知を再送し、`sandbox_credits` テーブルが 1 行のままであることを確認します。再起動後も同じデータベースを使います。Ctrl+C で停止します。

## サーバーが確認する内容

署名の対象はタイムスタンプと本文の元のバイト列です。許容する時刻差は 300 秒、本文の上限は 64 KiB です。指定したプロジェクトと請求書に対する入金イベント `payment.confirmed` の場合にのみ API を呼び出します。注文番号が保存済みの値と一致し、サンドボックスの請求書が `paid` で、販売者の判断を必要としない場合に入金を記録します。

イベントと入金を 1 回の挿入で記録します。プロジェクト内でイベント、請求書、注文のそれぞれに一意性制約があるため、複数の通知が同時に届いても二重計上を防げます。

## 応答の見方

- `401` — シークレット、サーバーの時刻、元の本文が変更されていないかを確認します。`413` は本文のサイズ超過です。
- `204` — 対象外のイベントを無視しました。`409` は請求書の情報が一致しないことを示します。
- `200 review` — 請求書を手動で確認します。`503` は API またはデータベースのエラーです。再送できます。

この例では入金確定だけを処理します。発送を自動化する前に、取引のロールバックと一部入金を別途照合する仕組みを用意してください。

[Cryptanio Wiki · webhookで注文の支払いを自動確認する方法](https://cryptanio.com/ja/wiki/webhook-chumon-shiharai-kakunin/)
