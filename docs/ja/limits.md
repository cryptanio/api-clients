# ネットワークと制限

[English](../limits.md) · [简体中文](../zh-CN/limits.md) · [Español](../es/limits.md) · [Português](../pt/limits.md) · [Deutsch](../de/limits.md) · [Français](../fr/limits.md) · [Русский](../ru/limits.md) · [한국어](../ko/limits.md) · **日本語**

[ホーム](../../README.ja.md) · [クイックスタート](quick-start.md) · [API リファレンス](api.md) · [使用例](../../examples/README.ja.md)

選択した API ホストの chains を使用して、その環境のネットワーク、資産、機能、確認回数のカタログを取得してください。一般カタログへの掲載は、その環境でのネットワークの有効化や、すべての操作への対応を保証しません。サービスの利用枠と予算は Account、価格は料金ページで確認してください。

認証済みRESTの上限は有料サービスなしで毎秒10件、ありで毎秒50件、瞬間枠は20/100です。Liveキーはこの枠を共有します。Sandboxは毎秒2件、瞬間枠4の独立した枠です。超過時はRetry-After付き429を返します。サービス枠とAPI制限は別です。

[サービスの料金と利用枠](https://cryptanio.com/ja/pricing/)

[GET /v1/health API の稼働状態を取得](https://cryptanio.com/ja/docs/reference/get-health/) [GET /v1/chains ネットワーク一覧を取得](https://cryptanio.com/ja/docs/reference/list-chains/)

[Sandbox](sandbox.md)

[エラーと安全な再試行](errors.md)
