# Python と Flask で ETH 決済を受け付ける

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[実践ガイド](../README.ja.md) · [API リファレンス](../../docs/ja/api.md) · [認証](../../docs/ja/authentication.md) · [Sandbox](../../docs/ja/sandbox.md) · [エラー処理](../../docs/ja/errors.md)

`0.01 ETH` のワークショップ参加券を販売する決済ページを作ります。Flask で請求書を作成し、サーバーに ID を保存して、入金が注文に対応するか確認します。ウォレットがなくても一連の流れを試せます。

[app.py](app.py) · [checkout.html](templates/checkout.html) · [requirements.txt](requirements.txt) · [Python SDK](../../clients/python/README.ja.md) · [ローカルテスト](test_app.py)

## キーを使わずに試す

Python 3.10 以上を用意してください。リポジトリのルートで POSIX 互換のシェルから次のコマンドを実行します。初回のインストールで Flask 3.1.3 と依存パッケージをダウンロードします。テストとデモにはキーも外部 API への接続も不要です。

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 guides/python-crypto-payments/test_app.py
CRYPTANIO_MODE=demo python3 guides/python-crypto-payments/app.py
```

`http://127.0.0.1:5051/` を開きます。**Create test invoice** をクリックすると、状態が `pending` になります。**Simulate payment**、**Check status** の順にクリックし、状態が `paid` のままであることを確認してください。処理はローカルで完結し、送金や商品の引き渡しは行いません。

## サーバーで請求書を照合する仕組み

フォームから送るのは操作名と CSRF 対策用のトークンです。価格、資産、ネットワークは Flask 側で指定します。プロセスのメモリに保存する注文は 1 件で、すべてのタブとブラウザーで共有されます。デモを最初から試すにはサーバーを再起動します。

Sandbox では、キーを使う前に `GET /v1/health` の応答に `sandbox_v1` が含まれるか確認します。SDK は `POST /v1/invoices` で請求書を作成します。**Check status** をクリックすると、保存した ID で `GET /v1/invoices/{id}` を呼び出します。ブラウザーから金額を変えたり注文を支払い済みにしたりすることはできません。

`wei()` は ETH の金額を表す文字列の小数部を 18 桁までゼロで埋め、wei 単位の整数に変換します。`verify()` は `asked` と注文価格、`amount_raw` と請求額をそれぞれ照合します。更新時には請求額が作成時から変わっていないことも確認します。

サーバーは請求書 ID、プロジェクト、注文番号、ネットワーク、資産、`sandbox: true` を確認します。状態が `paid` でも、最小単位で表した入金額 `paid` が `amount_raw` と一致する場合に限り、確認済みとします。一部入金、期限後の入金、過払いは個別に確認してください。請求額が注文価格を下回る場合や、入金に `needs_decision` が設定されている場合も確認に失敗します。

## Sandbox に接続する

`Ctrl+C` でデモを終了します。Sandbox で ETH 用の Ethereum テストアドレスがある決済プロジェクトを選びます。次の環境変数はサーバー側でのみ設定してください。ソースコード、URL、シェルの履歴に認証情報を残さないでください。

- `CRYPTANIO_API_KEY` — プロジェクト内で請求書の参照と作成が許可された `ck_test_…` キー。Live キーは使用できません。
- `CRYPTANIO_PROJECT_ID` — Sandbox のプロジェクト ID を文字列で指定します。
- `CRYPTANIO_IDEMPOTENCY_KEY` — この注文に固有の操作キー。半角英数字、ハイフン、アンダースコアを使って 16～80 文字で指定します。初回の送信前にリクエストと一緒に保存し、新しい注文には別のキーを使います。

Sandbox モードを明示的に有効にして、サーバーを再起動します。

```sh
CRYPTANIO_MODE=sandbox python3 guides/python-crypto-payments/app.py
```

**Create test invoice** をクリックします。Sandbox の管理画面で ID から請求書を探し、請求額全額の入金が確定する操作をシミュレートします。ページに戻り、**Check status** をクリックしてください。アプリは送金先アドレスを表示しません。**実際に送金しないでください。** Sandbox に設定した通知先には実際に通知が届くことがあります。

## 問題が発生した場合

フォームの送信時に `403` または `409` が返ったらページを再読み込みします。`502` や `unverified` が表示されたら、管理画面でプロジェクト、権限、テストアドレス、請求書を確認します。作成時の応答が届かなかった場合は、元の操作キーで同じリクエストを再送してください。タイムアウトだけでは処理結果を判断できません。

この開発用サーバーはローカルで 1 件の注文を扱うためのものです。実際のオンラインストアでは、利用者の認証、注文の永続化、重複発送を防ぐためのアトミックな処理が必要です。Sandbox で実際の入金を証明することはできません。

[Cryptanio Wiki · インボイスとは](https://cryptanio.com/ja/wiki/invoice-toha/)
