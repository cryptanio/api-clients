# Telegram ボットで請求書の決済をテストする

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ガイド一覧](../README.ja.md) · [コード](bot.mjs) · [テスト](bot.test.mjs) · [認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md)

購入者がマグカップを注文すると、ボットが 0.01 ETH のテスト用請求書を作成し、送金をシミュレーションして請求書の状態を確認します。ウォレットアドレスの送信、実際の入金、商品の発送は行いません。Telegram 内でデジタル商品やサービスを販売する際は [Telegram Stars](https://core.telegram.org/bots/payments-stars) を使用してください。

## オフラインで会話の流れを確認する

リポジトリのルートで Node.js 24 を使って次のコマンドを実行します。追加パッケージ、アカウント、認証情報は不要です。デモでは両サービスの応答を模擬します。テストではローカル HTTP サーバーを使って Node.js クライアントの動作も確認します。

```sh
node guides/telegram-payment-bot/bot.mjs
node --test guides/telegram-payment-bot/bot.test.mjs
```

`/invoice` の後に `pending`、`/simulate` の後に `paid` が表示されます。架空のデータを使うため、Telegram にメッセージは送信されません。

## Telegram を接続せずにサンドボックスで請求書を作成する

この手順では Cryptanio にデータを書き込みます。サンドボックスに登録した宛先には実際に通知が届く場合があります。決済受付プロジェクトに Ethereum のテスト用アドレスを追加し、サーバーで以下の環境変数を設定します。

- `CRYPTANIO_API_KEY` — 書き込み権限と `invoices`、`simulation` の権限を持つ `ck_test_…` キー。
- `CRYPTANIO_PROJECT_ID` — プロジェクト ID。
- `CRYPTANIO_ORDER_REF` — `mug-42` など、注文ごとに一意の注文番号。半角英数字、アンダースコア、ハイフンで 1～80 文字にします。

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox
```

スクリプトは `sandbox_v1` が利用できることを確認して請求書を作成します。支払い待ちであれば決済の確定をシミュレーションし、API で最新の状態を再取得します。管理画面で請求書を確認してください。新しい注文には新しい注文番号を使います。

## 1 人のユーザーとの個別チャットを有効にする

このコマンドを実行すると Telegram に接続し、実際に返信します。専用のテストボットを用意し、Telegram の Webhook が有効になっていないことと、他のプログラムがメッセージを取得していないことを確認します。ボットのトークンを `TELEGRAM_BOT_TOKEN` に、ご自身の数値のユーザー ID を `TELEGRAM_USER_ID` に設定します。トークンと API キーをチャットやログに残さないでください。

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox --telegram
```

`/start`、`/invoice`、`/simulate`、`/status` の順に送信します。ボットは [getUpdates](https://core.telegram.org/bots/api#getupdates) でメッセージを取得し、送信者と個別チャットの両方を確認します。転送されたメッセージ、グループの投稿、起動前に届いたコマンドは無視します。Ctrl+C で停止します。

## 応答を受け取れなかった場合

プロジェクト、注文番号、許可したユーザーを変えずに再起動し、`/invoice` を送信すると元の請求書を取得できます。ボットは作成とシミュレーションで別々の操作キーを使い、再試行時には同じキーを生成します。注文番号を変えると別の請求書が作成される場合があります。処理が停止した場合は、権限、リクエスト制限、Telegram への重複接続を確認してください。`review` の場合は手動で確認します。この例は 1 件の注文のみを扱い、Live キーを拒否します。

[Cryptanio Wiki · Telegram ボットで暗号資産の支払いを受け付ける方法](https://cryptanio.com/ja/wiki/crypto-payments-telegram-bot/)
