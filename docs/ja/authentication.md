# 認証

[English](../authentication.md) · [简体中文](../zh-CN/authentication.md) · [Español](../es/authentication.md) · [Português](../pt/authentication.md) · [Deutsch](../de/authentication.md) · [Français](../fr/authentication.md) · [Русский](../ru/authentication.md) · [한국어](../ko/authentication.md) · **日本語**

[ホーム](../../README.ja.md) · [クイックスタート](quick-start.md) · [API リファレンス](api.md) · [使用例](../../examples/README.ja.md)

サーバーから`Authorization: Bearer <API_KEY>`を送信します。[Account → API keys](https://account.cryptanio.com/api-keys)で必要なプロジェクトと操作だけを許可するLiveまたはSandboxキーを作成してください。連携テストにはSandboxを使います。

キーには読み取り専用、特定の操作、単一のプロジェクトやサービス、指定した IP/CIDR 範囲のアクセスを許可できます。有効期限、一時停止、失効もアクセスに影響します。キーを更新するには、適切な制限を持つ新しいキーを作成し、連携を切り替えてから古いキーを失効させてください。ブラウザーのコード、モバイルアプリ、URL にキーを埋め込まないでください。

| 範囲 | 目的 |
| --- | --- |
| `watches` | Monitoring |
| `events` | イベントと支払い |
| `invoices` | Payments の請求書 |
| `webhooks` | Webhook エンドポイント |
| `stream` | SSE |
| `simulation` | Sandbox決済をシミュレーション |

制限は互いに置き換わるのではなく、同時に適用されます。`401` はキーが受け入れられなかったことを示し、`403` は権限不足または許可されていない IP を示す場合があります。アクセスできないリソースは `404` を返す場合があります。[エラーと再試行](https://cryptanio.com/ja/docs.html#errors)を参照してください。

報告書、ログ、スクリーンショットからキー、Webhook のシークレット、購入者用リンク、アカウント情報、取引データを削除します。漏えいしたキーは直ちに失効させてください。

[セキュリティ](../../SECURITY.ja.md)
