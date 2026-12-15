# よくある質問

[English](../faq.md) · [简体中文](../zh-CN/faq.md) · [Español](../es/faq.md) · [Português](../pt/faq.md) · [Deutsch](../de/faq.md) · [Français](../fr/faq.md) · [Русский](../ru/faq.md) · [한국어](../ko/faq.md) · **日本語**

[ホーム](../../README.ja.md) · [クイックスタート](quick-start.md) · [API リファレンス](api.md) · [使用例](../../examples/README.ja.md)

## アカウントなしで試せますか？

稼働状況と対応ネットワークは公開されています。決済のシミュレーションにはテストキーが必要です。

## どの決済リンクを送ればよいですか？

購入者が決済方法を選ぶ場合、請求書の作成時に返された `checkout_url` をそのまま送ります。後から取得したリンクは閲覧専用です。

## 購入者が決済画面から戻ると支払いは確定しますか？

API または署名を検証した Webhook で請求書を確認します。商品を渡す前に注文内容と決済情報を照合してください。

## タイムアウト後に再試行できますか？

請求書の作成とシミュレーションは同じ本文と同じ `Idempotency-Key` で再試行します。その他の書き込みでは先に現在の状態を確認します。

[認証](authentication.md) · [Sandbox](sandbox.md) · [エラーと安全な再試行](errors.md) · [ネットワークと制限](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
