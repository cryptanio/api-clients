# AI アシスタント向け連携ガイド

[English](integration.md) · [简体中文](integration.zh-CN.md) · [Español](integration.es.md) · [Português](integration.pt.md) · [Deutsch](integration.de.md) · [Français](integration.fr.md) · [Русский](integration.ru.md) · [한국어](integration.ko.md) · **日本語**

[ホーム](../README.ja.md) · [クイックスタート](../docs/ja/quick-start.md) · [API リファレンス](../docs/ja/api.md) · [使用例](../examples/README.ja.md)

サーバーアプリケーションに Cryptanio を組み込む際は、この手順に従ってください。

読み取り専用の呼び出しから始めます。リソースを作成または変更する前に明示的な許可を得てください。チャットでキーを要求しないでください。

[OpenAPI 3.1](../openapi/openapi.json) · [Docs](https://cryptanio.com/ja/docs.md) · [llms.txt](https://cryptanio.com/docs/llms.txt) · [MCP](https://cryptanio.com/ja/mcp/)

## 認証

サーバーから`Authorization: Bearer <API_KEY>`を送信します。[Account → API keys](https://account.cryptanio.com/api-keys)で必要なプロジェクトと操作だけを許可するLiveまたはSandboxキーを作成してください。連携テストにはSandboxを使います。

LiveとSandboxは同じAPIアドレスとv1契約を使います。テストキーは分離されたテストデータを選択します。応答ヘッダーX-Cryptanio-Modeがモードを示します。先にhealth.capabilitiesのsandbox_v1を確認してください。文書のバージョンは配備の証明ではありません。

## Payments の請求書

請求書の作成とシミュレーションは同じ本文と同じ `Idempotency-Key` で再試行します。その他の書き込みでは先に現在の状態を確認します。

購入者が決済方法を選ぶ場合、請求書の作成時に返された `checkout_url` をそのまま送ります。後から取得したリンクは閲覧専用です。

API または署名を検証した Webhook で請求書を確認します。商品を渡す前に注文内容と決済情報を照合してください。

購入者に、返されたネットワーク、資産、アドレス、`amount`、有効期限を表示します。`payment_route`がある場合は、その`kind`と正確な文字列`value`も渡してください。destination_tag、memo、comment、referenceは、このインボイスに支払いを対応付けるために必須です。注文の`reference`フィールドは別のものです。

## 署名の検証

JSON を解析する前に、空白や改行を含む元の本文バイト列に対して HMAC を検証してください。時刻の新しさの確認はリプレイを抑えますが、永続的な event_id による重複排除の代わりにはなりません。例では 64 文字の 16 進署名と、サーバー時刻から 300 秒以内のタイムスタンプだけを受け入れます。対象の Webhook 送信先のシークレットを使用してください。

配信は少なくとも一度行われる方式で、同じイベントが複数回届く場合があります。署名を検証後、連携側で `event_id` により重複を排除してください。処理の記録と業務上の変更を同じデータベーストランザクションで保存します。tx_id/address/asset のキーは異なる遷移、方向、プロジェクトをまとめてしまうため、event_id の代わりにはなりません。

[認証](../docs/ja/authentication.md) · [Sandbox](../docs/ja/sandbox.md) · [エラーと安全な再試行](../docs/ja/errors.md) · [ネットワークと制限](../docs/ja/limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
