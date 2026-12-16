# 連携ガイド

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ホーム](../README.ja.md) · [クイックスタート](../docs/ja/quick-start.md) · [サンプル](../examples/README.ja.md) · [Sandbox](../docs/ja/sandbox.md)

まず各ガイドのローカルデモを試してください。コマンドはリポジトリのルートで実行します。Node.js 24 LTS では追加パッケージは不要です。デモはローカルデータを使用し、API キーなしで動作します。

| ガイド | 必要なツール |
| --- | --- |
| [Python と Flask で ETH 決済を受け付ける](python-crypto-payments/README.ja.md) | Python 3.10+ · Flask 3.1.3 |
| [PHP で Ethereum 上の USDT 決済を受け付ける](php-usdt-payments/README.ja.md) | PHP 8.1+ · cURL · Python 3.10+ |
| [Telegram ボットで請求書の決済をテストする](telegram-payment-bot/README.ja.md) | Node.js 24 |
| [署名付き Webhook で注文の入金を一度だけ記録する](webhook-order-confirmation/README.ja.md) | Node.js 24 · SQLite |
| [1 つのプロジェクトで複数のウォレットアドレスを監視する](wallet-monitoring/README.ja.md) | Node.js 18+ |
| [カートから USDT の請求書を作成する](shopping-cart/README.ja.md) | Node.js 24 |
| [Cryptanio Pay で寄付ページを作成する](crypto-donations/README.ja.md) | Node.js 24 |
| [請求書の支払い後に 30 日間の利用権を付与する](subscription-access/README.ja.md) | Node.js 24 · SQLite |
| [決済イベントをリアルタイムで表示する](realtime-events/README.ja.md) | Node.js 18+ |
| [請求書の期限前と期限後の支払いをテストする](sandbox-payments/README.ja.md) | Node.js 18+ |

## 10 件のサンプルとテストを実行する

Bash · Python 3.10+ · PHP 8.1+ · cURL · Node.js 24 LTS · [GitHub Actions](../.github/workflows/check.yml)

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 tests/docs.py
bash tests/guides.sh
```

**認証情報はサーバーで管理してください。テスト用アドレスに送金しないでください。Sandbox の通知が実際の受信者に届く場合があります。**
