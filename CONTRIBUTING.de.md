# Mitwirken

[English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh-CN.md) · [Español](CONTRIBUTING.es.md) · [Português](CONTRIBUTING.pt.md) · **Deutsch** · [Français](CONTRIBUTING.fr.md) · [Русский](CONTRIBUTING.ru.md) · [한국어](CONTRIBUTING.ko.md) · [日本語](CONTRIBUTING.ja.md)

[Startseite](README.de.md) · [Schnellstart](docs/de/quick-start.md) · [API-Referenz](docs/de/api.md) · [Beispiele](examples/README.de.md)

Halten Sie die Methoden mit OpenAPI in Einklang. Ergänzen Sie einen lokalen Test, aktualisieren Sie alle neun Sprachfassungen und beschreiben Sie das erwartete Ergebnis. Verwenden Sie fiktive Daten.

Entfernen Sie Schlüssel, Webhook-Geheimnisse, Käuferlinks, Konto- und Transaktionsdaten aus Berichten, Protokollen und Screenshots. Widerrufen Sie offengelegte Schlüssel sofort.

## Lokale Tests

Die Tests verwenden einen lokalen HTTP-Server und fiktive Daten. Sie benötigen weder ein Cryptanio-Konto noch einen API-Schlüssel.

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

[Sicherheit](SECURITY.de.md) · [MIT](LICENSE)
