<img src="assets/mark.svg" width="64" alt="">

# Cryptanio API クライアント

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

**サーバーを [Cryptanio](https://cryptanio.com/ja/) に接続すると、暗号資産決済の受付、請求書の発行、ウォレットアドレスの監視ができます。** 9 種類のクライアントは、それぞれイベントストリームやサンドボックスでの決済シミュレーションを含む公開 REST API v1 の全 17 操作に対応しています。

[クイックスタート](docs/ja/quick-start.md) · [API リファレンス](docs/ja/api.md) · [OpenAPI](openapi/openapi.json) · [サンプル](examples/README.ja.md) · [連携ガイド](guides/README.ja.md) · [オンラインドキュメント](https://cryptanio.com/ja/docs.html)

## キーなしで最初のリクエストを送る

リポジトリのルートで、Python 3.10 以降を使って次のコマンドを実行します。追加パッケージは不要です。

```sh
python3 clients/python/health.py
```

クライアントは `GET /v1/health` を呼び出し、サービスの状態を JSON 形式で出力します。シミュレーションを行う前に、`capabilities` に `sandbox_v1` が含まれていることを確認してください。

## クライアントを選ぶ

各言語のガイドでは、クライアントの設定方法と、同じリクエストでサービスの状態を確認する方法を説明しています。

| クライアント | 動作要件 |
| --- | --- |
| [Python](clients/python/README.ja.md) | Python 3.10+ |
| [Node.js](clients/node/README.ja.md) | Node.js 18+ |
| [TypeScript](clients/typescript/README.ja.md) | Node.js 24.3+ |
| [PHP](clients/php/README.ja.md) | PHP 8.1+, cURL |
| [Go](clients/go/README.ja.md) | Go 1.22+ |
| [Rust](clients/rust/README.ja.md) | Rust 2021, Cargo, reqwest 0.12, serde_json 1 |
| [Java](clients/java/README.ja.md) | JDK 17+, Gson |
| [C#](clients/csharp/README.ja.md) | .NET 10 |
| [Bash](clients/bash/README.ja.md) | Bash 3.2+, curl 8.4+, jq 1.6+ |

## 連携ガイド

各ガイドには認証情報なしで動くサンプルと、ローカルで繰り返し実行できるテストがあります。

- [Python と Flask で ETH 決済を受け付ける](guides/python-crypto-payments/README.ja.md)
- [Telegram ボットで請求書の決済をテストする](guides/telegram-payment-bot/README.ja.md)
- [署名付き Webhook で注文の入金を一度だけ記録する](guides/webhook-order-confirmation/README.ja.md)

**[全 10 件のガイドを見る](guides/README.ja.md)**

## 決済をテストする

1. 必要な権限を持つ[テストキー](docs/ja/authentication.md)を作成し、サーバーで保管します。Live と Sandbox の接続先はどちらも `https://api.cryptanio.com/v1` です。`ck_test_…` のキーで Sandbox、`ck_live_…` のキーで Live を選択します。
2. [サンドボックス](docs/ja/sandbox.md)で支払い方法を指定して請求書を作成します。`POST /v1/simulate` で決済をシミュレーションし、請求書のステータスを確認します。**テスト用アドレスには絶対に送金しないでください。**
3. [Webhook の配信](docs/ja/webhooks.md)をテストします。受信したリクエストの本文を加工せずに署名を検証し、各 `event_id` を一度だけ処理します。

## 本番で決済を受け付ける前に

- **請求書の重複発行を防ぎます。** 送信前にリクエストの本文と `Idempotency-Key` を保存してください。タイムアウトした場合は、同じ本文とキーで再試行します。
- **支払い情報を正確に保ちます。** 金額は文字列のまま扱います。API が `payment_route` を返した場合は、必要なタグ、メモ、コメント、参照値を受け取ったとおりに表示してください。
- **サーバーで支払いを確認します。** 注文を処理する前に請求書のステータスを確認してください。購入者は支払いを完了せずに決済ページから戻ることもできます。

## 連携に役立つ資料

[エラーと再試行](docs/ja/errors.md) · [利用制限](docs/ja/limits.md) · [よくある質問](docs/ja/faq.md) · [AI 向け連携ガイド](ai/integration.ja.md) · [MCP](https://cryptanio.com/ja/mcp/)

[開発への参加とテスト](CONTRIBUTING.ja.md) · [セキュリティ](SECURITY.ja.md) · [変更履歴](CHANGELOG.ja.md) · [サポート](https://cryptanio.com/ja/contact/)

© 2026 Cryptanio. クライアントのコード、サンプル、ドキュメントには [MIT ライセンス](LICENSE)が適用されます。Cryptanio のサービスには[利用規約](https://cryptanio.com/ja/terms/)が適用されます。
