# Contributing

**English** · [简体中文](CONTRIBUTING.zh-CN.md) · [Español](CONTRIBUTING.es.md) · [Português](CONTRIBUTING.pt.md) · [Deutsch](CONTRIBUTING.de.md) · [Français](CONTRIBUTING.fr.md) · [Русский](CONTRIBUTING.ru.md) · [한국어](CONTRIBUTING.ko.md) · [日本語](CONTRIBUTING.ja.md)

[Home](README.md) · [Quick start](docs/quick-start.md) · [API reference](docs/api.md) · [Examples](examples/README.md)

Keep public methods consistent with OpenAPI. Include a local test, update all nine translations and describe the expected result. Use only synthetic examples.

Remove keys, webhook secrets, buyer links, account details and transaction data before sharing a report, log or screenshot. Revoke an exposed key immediately.

## Local tests

These tests use a local HTTP server and synthetic data. No Cryptanio account or API key is needed.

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

[Security](SECURITY.md) · [MIT](LICENSE)
