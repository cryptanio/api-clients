# カートから USDT の請求書を作成する

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ガイド一覧](../README.ja.md) · [shop.mjs](shop.mjs) · [shop.test.mjs](shop.test.mjs) · [Node.js SDK](../../clients/node/README.ja.md) · [Sandbox](../../docs/ja/sandbox.md)

購入者が 12.95 USDT のポスターを 2 枚、2.05 USDT のカードを 1 枚選びます。サーバーは商品コードと数量だけを読み取り、重複した行を拒否し、自分の商品台帳の価格を使って 0.01 USDT 単位で合計します。

## ローカルで実行する

コマンドはリポジトリのルートで実行します。Node.js 24 LTS では追加パッケージは不要です。デモはローカルデータを使用し、API キーなしで動作します。

```sh
node guides/shopping-cart/shop.mjs
node --test guides/shopping-cart/shop.test.mjs
```

どちらの行も注文合計は `27.95` です。購入者には `toSend` の値、この例では `27.950001` を表示します。Cryptanio は請求書を区別するために支払額を調整する場合があります。`asked` を注文価格と、`paid` を `amount_raw` と照合します。発送できるのは 2 行目だけです。デモでは発送しません。

## Sandbox で試す

カートの内容と一意の `CRYPTANIO_IDEMPOTENCY_KEY` を保存します。キーには半角英数字、ハイフン、アンダースコアを 16〜80 文字使います。`CRYPTANIO_PROJECT_ID` と `CRYPTANIO_API_KEY` を設定し、`invoices` の作成と読み取りが可能な `ck_test_` キーを使います。テストプロジェクトで Ethereum の USDT を有効にします。

```sh
node guides/shopping-cart/shop.mjs --sandbox
```

コマンドがテスト請求書を作成して最新の状態を取得します。管理画面で支払いをシミュレートしてください。タイムアウト後は同じキーで元のリクエストを再送します。以降の照会には保存した請求書 ID を使います。カートを変更したら新しい注文とキーを作成します。不一致や `needs_decision` がある場合は自動発送を保留します。

**認証情報はサーバーで管理してください。テスト用アドレスに送金しないでください。Sandbox の通知が実際の受信者に届く場合があります。**

[Cryptanio Wiki · 自分のサイトで暗号資産の支払いを受け付ける方法](https://cryptanio.com/ja/wiki/saito-kasotsuka-kessai/)
