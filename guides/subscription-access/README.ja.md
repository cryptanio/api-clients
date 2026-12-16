# 請求書の支払い後に 30 日間の利用権を付与する

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ガイド一覧](../README.ja.md) · [access.mjs](access.mjs) · [access.test.mjs](access.test.mjs) · [Node.js SDK](../../clients/node/README.ja.md) · [Sandbox](../../docs/ja/sandbox.md)

読者が 30 日分の利用料として 0.01 ETH を支払います。アプリケーションが支払い済みの請求書を基に有効期限を計算します。ウォレットからの自動引き落としはありません。サンドボックスでは Pay と Cryptanio 標準のサブスクリプション機能は利用できません。

## ローカルで実行する

コマンドはリポジトリのルートで実行します。Node.js 24 LTS では追加パッケージは不要です。デモはローカルデータを使用し、API キーなしで動作します。

```sh
node guides/subscription-access/access.mjs
node --test guides/subscription-access/access.test.mjs
```

最初の確認では `granted`、再確認では `duplicate` が返ります。この例では 1 月 1 日の支払いで 1 月 31 日 12:00 UTC まで利用できます。SQLite には請求書ごとに一度だけ記録します。期限前の更新なら元の期限に 30 日を加え、期限が切れていれば支払い時点から新しい期間を開始します。

## Sandbox で試す

サンドボックスで Ethereum の 0.01 ETH の請求書を作成し、この期間に固有の `reference` を指定します。入金確定をシミュレーションします。保存した注文から `CRYPTANIO_PROJECT_ID`、`CRYPTANIO_INVOICE_ID`、`CRYPTANIO_REFERENCE` を設定します。`CRYPTANIO_API_KEY` には `invoices` の読み取り権限を持つ `ck_test_` キーを設定します。

```sh
node guides/subscription-access/access.mjs --sandbox
```

コマンドは請求書を 2 回取得します。状態が `paid` で追加の判断が不要なことと、入金額 `paid` が `amount_raw` に完全に一致することを確認します。`hold` では延長しません。エラー時は注文、金額、サーバーの UTC 時刻を確認してください。デモはメモリ上で動作します。実際のアプリでは永続的なデータベースを使い、サーバー側で注文とアカウントを紐付けてください。

**認証情報はサーバーで管理してください。テスト用アドレスに送金しないでください。Sandbox の通知が実際の受信者に届く場合があります。**

[Cryptanio Wiki · サブスクリプション料金を暗号資産で受け取る方法](https://cryptanio.com/ja/wiki/crypto-subscription-payments/)
