# Участие в разработке

[English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh-CN.md) · [Español](CONTRIBUTING.es.md) · [Português](CONTRIBUTING.pt.md) · [Deutsch](CONTRIBUTING.de.md) · [Français](CONTRIBUTING.fr.md) · **Русский** · [한국어](CONTRIBUTING.ko.md) · [日本語](CONTRIBUTING.ja.md)

[Главная](README.ru.md) · [Быстрый старт](docs/ru/quick-start.md) · [Справочник API](docs/ru/api.md) · [Примеры](examples/README.ru.md)

Сверьте публичные методы с OpenAPI. Добавьте локальный тест, обновите все девять языковых версий и опишите ожидаемый результат. В примерах используйте только вымышленные данные.

Удалите из отчёта, журналов и снимков экрана ключи, секреты вебхуков, ссылки покупателей, данные аккаунта и транзакций. Если ключ раскрыт, сразу отзовите его.

## Локальные тесты

Тесты используют локальный HTTP-сервер и вымышленные данные. Аккаунт Cryptanio и ключ API не нужны.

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

[Безопасность](SECURITY.ru.md) · [MIT](LICENSE)
