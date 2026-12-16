# PHP で Ethereum 上の USDT 決済を受け付ける

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[実践ガイド](../README.ja.md) · [API リファレンス](../../docs/ja/api.md) · [認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md) · [エラー処理](../../docs/ja/errors.md)

写真プリントの代金 `12.50 USDT` を請求します。Ethereum 上の ERC-20 トークンを例に、請求額が注文価格とわずかに異なる理由と、両方の金額を PHP で確認する方法を説明します。

[public/index.php](public/index.php) · [checkout.php](checkout.php) · [PHP SDK](../../clients/php/README.ja.md) · [ローカルテスト](test_checkout.py)

## キーを使わずに試す

PHP 8.1 以上で cURL とセッションを有効にしてください。テストでは Python 3.10 以上の標準ライブラリも使います。リポジトリのルートでコマンドを実行します。`-t` で `public` だけを公開し、SDK と処理用の PHP ファイルは公開ディレクトリの外に置きます。キーや外部 API への接続は不要です。

```sh
python3 guides/php-usdt-payments/test_checkout.py
CRYPTANIO_MODE=demo php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

`http://127.0.0.1:8052/` を開きます。**Create test invoice** をクリックすると、状態が `pending` になります。**Simulate payment**、**Check status** の順にクリックし、状態が `paid` のままであることを確認してください。処理はローカルで完結し、送金や商品の引き渡しは行いません。

## サーバーで請求書を照合する仕組み

フォームから送るのは操作名と CSRF 対策用のトークンです。PHP は確認済みの請求書情報をセッションに保存します。デモでは `asked` が `12.5`、`amount` が `12.500001` です。最小単位 1 つ分の差で 2 件の請求書を区別できます。もう一度試すにはセッション Cookie を削除してください。

Sandbox では、キーを使う前に `GET /v1/health` の応答に `sandbox_v1` が含まれるか確認します。SDK は `POST /v1/invoices` で請求書を作成します。**Check status** をクリックすると、保存した ID で `GET /v1/invoices/{id}` を呼び出します。ブラウザーから金額を変えたり注文を支払い済みにしたりすることはできません。

`units()` は浮動小数点数を使わず、小数部を 6 桁までゼロで埋めます。デモの請求額を最小単位で表すと `12500001` です。`verifyInvoice()` は `asked` を注文価格と照合し、`amount_raw` を確認した上で、更新時には当初の請求額とも照合します。ネットワークによって小数桁数は異なります。

サーバーは請求書 ID、プロジェクト、注文番号、ネットワーク、資産、`sandbox: true` を確認します。状態が `paid` でも、最小単位で表した入金額 `paid` が `amount_raw` と一致する場合に限り、確認済みとします。一部入金、期限後の入金、過払いは個別に確認してください。請求額が注文価格を下回る場合や、入金に `needs_decision` が設定されている場合も確認に失敗します。

## Sandbox に接続する

`Ctrl+C` でデモを終了します。Sandbox で USDT 用の Ethereum テストアドレスがある決済プロジェクトを選びます。次の環境変数はサーバー側でのみ設定してください。ソースコード、URL、シェルの履歴に認証情報を残さないでください。

- `CRYPTANIO_API_KEY` — プロジェクト内で請求書の参照と作成が許可された `ck_test_…` キー。Live キーは使用できません。
- `CRYPTANIO_PROJECT_ID` — Sandbox のプロジェクト ID を文字列で指定します。
- `CRYPTANIO_IDEMPOTENCY_KEY` — この注文に固有の操作キー。半角英数字、ハイフン、アンダースコアを使って 16～80 文字で指定します。初回の送信前にリクエストと一緒に保存し、新しい注文には別のキーを使います。

Sandbox モードを明示的に有効にして、サーバーを再起動します。

```sh
CRYPTANIO_MODE=sandbox php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

**Create test invoice** をクリックします。Sandbox の管理画面で ID から請求書を探し、請求額全額の入金が確定する操作をシミュレートします。ページに戻り、**Check status** をクリックしてください。アプリは送金先アドレスを表示しません。**実際に送金しないでください。** Sandbox に設定した通知先には実際に通知が届くことがあります。

## 問題が発生した場合

フォームの送信時に `403` または `409` が返ったらページを再読み込みします。`502` や `unverified` が表示されたら、管理画面でプロジェクト、権限、テストアドレス、請求書を確認します。作成時の応答が届かなかった場合は、元の操作キーで同じリクエストを再送してください。タイムアウトだけでは処理結果を判断できません。

この開発用サーバーはローカルで 1 件の注文を扱うためのものです。実際のオンラインストアでは、利用者の認証、注文の永続化、重複発送を防ぐためのアトミックな処理が必要です。Sandbox で実際の入金を証明することはできません。

[Cryptanio Wiki · WebサイトでUSDT決済を受け付ける方法](https://cryptanio.com/ja/wiki/accept-usdt-payments-website/)
