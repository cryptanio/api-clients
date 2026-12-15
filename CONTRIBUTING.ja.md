# 開発に参加する

[English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh-CN.md) · [Español](CONTRIBUTING.es.md) · [Português](CONTRIBUTING.pt.md) · [Deutsch](CONTRIBUTING.de.md) · [Français](CONTRIBUTING.fr.md) · [Русский](CONTRIBUTING.ru.md) · [한국어](CONTRIBUTING.ko.md) · **日本語**

[ホーム](README.ja.md) · [クイックスタート](docs/ja/quick-start.md) · [API リファレンス](docs/ja/api.md) · [使用例](examples/README.ja.md)

公開メソッドを OpenAPI に合わせ、ローカルテストと期待する結果を追加します。9 言語すべての文書を更新し、例には架空のデータを使用してください。

報告書、ログ、スクリーンショットからキー、Webhook のシークレット、購入者用リンク、アカウント情報、取引データを削除します。漏えいしたキーは直ちに失効させてください。

## ローカルテスト

ローカル HTTP サーバーと架空のデータを使うテストです。Cryptanio のアカウントや API キーは不要です。

Python 3.10+ · Node.js 24.3+ · TypeScript 5.9 · PHP 8.1+ (cURL) · Go 1.22+ · Rust (Cargo) · JDK 17+ · .NET 10 · Bash 3.2+ · ShellCheck · curl 8.4+ · jq 1.6+

```sh
python3 tests/docs.py
bash tests/run.sh
```

Python + Node.js

```sh
bash tests/run.sh python node
```

OpenAPI 3.1

```sh
python3 -m venv .venv
.venv/bin/pip install openapi-spec-validator==0.9.0
.venv/bin/openapi-spec-validator openapi/openapi.json
```

[セキュリティ](SECURITY.ja.md) · [MIT](LICENSE)
