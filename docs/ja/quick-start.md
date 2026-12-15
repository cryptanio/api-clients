# クイックスタート

[English](../quick-start.md) · [简体中文](../zh-CN/quick-start.md) · [Español](../es/quick-start.md) · [Português](../pt/quick-start.md) · [Deutsch](../de/quick-start.md) · [Français](../fr/quick-start.md) · [Русский](../ru/quick-start.md) · [한국어](../ko/quick-start.md) · **日本語**

[ホーム](../../README.ja.md) · [API リファレンス](api.md) · [使用例](../../examples/README.ja.md)

キーなしで `GET /v1/health` を呼び出すと、データを作成せずに API の状態と利用可能な機能を確認できます。

コマンドを 1 つ選んでください。初回ビルドで依存関係をダウンロードする場合があります。応答のバージョンや機能は変わることがあります。

## リポジトリのルートで実行

| クライアント | macOS / Linux |
| --- | --- |
| [Python](../../clients/python/README.ja.md) | `python3 clients/python/health.py` |
| [Node.js](../../clients/node/README.ja.md) | `node clients/node/health.mjs` |
| [TypeScript](../../clients/typescript/README.ja.md) | `node clients/typescript/health.mts` |
| [PHP](../../clients/php/README.ja.md) | `php clients/php/health.php` |
| [Go](../../clients/go/README.ja.md) | `(cd clients/go && go run ./cmd/health)` |
| [Rust](../../clients/rust/README.ja.md) | `cargo run --locked --manifest-path clients/rust/Cargo.toml --example health` |
| [Java](../../clients/java/README.ja.md) | `(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)` |
| [C#](../../clients/csharp/README.ja.md) | `dotnet run --project clients/csharp/Health.csproj` |
| [Bash](../../clients/bash/README.ja.md) | `bash clients/bash/cryptanio.sh getHealth` |

## 応答例

```json
{
  "status": "ok",
  "version": "1.1.3 27",
  "capabilities": [
    "sandbox_v1"
  ]
}
```

## 始める

APIはサーバー向けです。AccountでLiveサービスとアドレスプールを設定するか、連携テスト用にSandboxを選択してください。

- アカウントを確認してください。Liveでは[My services](https://account.cryptanio.com/finance/services)で必要なサービスを有効化します。Sandboxテストに有料サービスは不要です。
- 最小限の権限で [API キー](https://account.cryptanio.com/api-keys)を作成し、サーバーに保管してください。
- 目的を選択してください：[アドレスを監視](https://cryptanio.com/ja/docs.html#quickstart)、[請求書を作成](https://cryptanio.com/ja/docs.html#invoices)、または[イベントを受信](https://cryptanio.com/ja/docs.html#webhooks)。

例はAPIキーで選択したモードを使用します。Liveの書き込みはサービスの利用枠を消費する場合があります。例にキーは埋め込まず、環境変数から読み取ります。

[暗号資産を送らずにSandboxから始める](https://cryptanio.com/ja/docs.html#sandbox)

[認証](authentication.md) · [Sandbox](sandbox.md) · [エラーと安全な再試行](errors.md) · [ネットワークと制限](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
