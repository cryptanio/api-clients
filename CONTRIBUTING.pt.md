# Como contribuir

[English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh-CN.md) · [Español](CONTRIBUTING.es.md) · **Português** · [Deutsch](CONTRIBUTING.de.md) · [Français](CONTRIBUTING.fr.md) · [Русский](CONTRIBUTING.ru.md) · [한국어](CONTRIBUTING.ko.md) · [日本語](CONTRIBUTING.ja.md)

[Início](README.pt.md) · [Início rápido](docs/pt/quick-start.md) · [Referência da API](docs/pt/api.md) · [Exemplos](examples/README.pt.md)

Siga a especificação OpenAPI nos métodos públicos. Inclua um teste local, atualize as nove traduções e descreva o resultado esperado. Use dados fictícios.

Remova chaves, segredos de webhooks, links de compradores e dados de contas e transações de relatórios, logs e capturas de tela. Revogue imediatamente qualquer chave exposta.

## Testes locais

Os testes usam um servidor HTTP local e dados fictícios. Não é preciso ter conta na Cryptanio nem chave de API.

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

[Segurança](SECURITY.pt.md) · [MIT](LICENSE)
