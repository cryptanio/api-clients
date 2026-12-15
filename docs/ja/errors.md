# エラーと安全な再試行

[English](../errors.md) · [简体中文](../zh-CN/errors.md) · [Español](../es/errors.md) · [Português](../pt/errors.md) · [Deutsch](../de/errors.md) · [Français](../fr/errors.md) · [Русский](../ru/errors.md) · [한국어](../ko/errors.md) · **日本語**

[ホーム](../../README.ja.md) · [クイックスタート](quick-start.md) · [API リファレンス](api.md) · [使用例](../../examples/README.ja.md)

```json
{"error":{"code":"forbidden","message":"this API key is read-only"}}
```

ロジックには HTTP ステータスと error.code、診断には message を使用してください。成功した一覧応答には data があり、単一のオブジェクトは直接返されます。Health は 503 の場合も含め、独自の status/version スキーマを使用します。message の厳密な文言に依存しないでください。

| HTTP | 操作 |
| --- | --- |
| 400 | JSON、形式、パラメーターを修正してください。変更せずに再試行しないでください。 |
| 401 | キー、有効期限、一時停止、失効を確認してください。 |
| 403 | スコープ、読み取り／書き込み、プロジェクト、サービス、IP、アカウント認証を確認してください。 |
| 404 | ID、キーのモード、アクセス権を確認してください。制限によってリソースが非表示になる場合があります。 |
| 402 | Monitoring の監視数上限です。プランを確認してください。 |
| 409 | 競合、無効なサービス、使用中のプール、または制限。コードを確認してください。 |
| 429 | Retry-After に従い、アカウント全体のリクエスト頻度を下げてください |
| 500 / 503 | 上限を設けたバックオフで再試行してください。請求書作成では元の Idempotency-Key を必ず使用します |

請求書の作成とシミュレーションは同じ本文と同じ `Idempotency-Key` で再試行します。その他の書き込みでは先に現在の状態を確認します。

[ネットワークと制限](limits.md)
