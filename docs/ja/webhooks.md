# Webhook イベント

[English](../webhooks.md) · [简体中文](../zh-CN/webhooks.md) · [Español](../es/webhooks.md) · [Português](../pt/webhooks.md) · [Deutsch](../de/webhooks.md) · [Français](../fr/webhooks.md) · [Русский](../ru/webhooks.md) · [한국어](../ko/webhooks.md) · **日本語**

[ホーム](../../README.ja.md) · [クイックスタート](quick-start.md) · [API リファレンス](api.md) · [使用例](../../examples/README.ja.md)

## 署名の検証

JSON を解析する前に、空白や改行を含む元の本文バイト列に対して HMAC を検証してください。時刻の新しさの確認はリプレイを抑えますが、永続的な event_id による重複排除の代わりにはなりません。例では 64 文字の 16 進署名と、サーバー時刻から 300 秒以内のタイムスタンプだけを受け入れます。対象の Webhook 送信先のシークレットを使用してください。

[Node.js](../../examples/webhooks/webhook-node.mjs) · [Go](../../examples/webhooks/webhook-go.go)

配信は少なくとも一度行われる方式で、同じイベントが複数回届く場合があります。署名を検証後、連携側で `event_id` により重複を排除してください。処理の記録と業務上の変更を同じデータベーストランザクションで保存します。tx_id/address/asset のキーは異なる遷移、方向、プロジェクトをまとめてしまうため、event_id の代わりにはなりません。

署名された本文から `event_type` と `event_id` を読み取ってください。X-Event-Type/X-Event-Id ヘッダーは HMAC に含まれないため、使用する場合は本文と照合してください。支払いの更新時は project_id、direction、payment.revision を考慮してください。配信順序を前提にせず、不明な種類は安全に無視しながら診断用に保存してください。

| 系統 | 本文 |
| --- | --- |
| payment.pending / confirmed / rolled_back | 入金 |
| debit.pending / confirmed / rolled_back | 出金 |
| contract.approval / owner_added / owner_removed / threshold_changed / permissions_changed | contract |
| contract.rolled_back | contract |
| asset.unexpected | contract。資産は受け付け済みの支払いとして計上されません |
| account.notice / account.notification / treasury.alarm / subscription.notice | notice.subject, notice.text |
| webhook.test | 支払いを伴わない制御イベント |

`schema_version: v1` はイベントの種類に応じて payment、contract、notice を含みます。webhook.test にはありません。ID と金額は文字列です。amount_raw は最小単位、amount は小数表記です。ネットワークと資産は chains で確認してください。完全なオブジェクトスキーマは [OpenAPI](https://cryptanio.com/openapi.json) にあります。

| ヘッダー | 意味 |
| --- | --- |
| X-Timestamp | 署名時の Unix 秒 |
| X-Signature | hex HMAC-SHA256(timestamp + '.' + raw body) |
| X-Event-Id / X-Event-Type | 署名対象の本文と比較してください。 |
| X-Attempt | 1 から始まる試行番号 |

イベントを永続的に受け付けた後、`2xx` を返してください。各試行のタイムアウトは 10 秒です。ネットワーク障害、408、425、429、5xx は最長 24 時間再試行し、待機時間は 2 秒から 15 分でランダムな変動を加えます。Retry-After に従います。リダイレクトは追跡しません。その他の 3xx/4xx は配信を終了し、410 は送信先と未配信キューを廃止します。

## Webhook エンドポイント

特定のプロジェクトにポート 443 の公開 HTTPS URL を追加します。URL 内の認証情報、フラグメント、リダイレクト、非公開の宛先は許可されません。アカウントあたり最大 20 件のエンドポイントを登録できます。各エンドポイントのシークレットは初回作成時のみ返されるため、サーバーに保存してください。

[Sandbox](sandbox.md)
