<img src="assets/mark.svg" width="64" alt="">

# API-Clients für Cryptanio

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

**Verbinden Sie Ihren Server mit [Cryptanio](https://cryptanio.com/de/), um Kryptozahlungen anzunehmen, Rechnungen zu erstellen und Wallet-Adressen zu überwachen.** Jeder der neun Clients unterstützt alle 17 Operationen der öffentlichen REST-API v1, einschließlich des Ereignisstreams und der Zahlungssimulation in der Sandbox.

[Schnellstart](docs/de/quick-start.md) · [API-Referenz](docs/de/api.md) · [OpenAPI](openapi/openapi.json) · [Beispiele](examples/README.de.md) · [Integrationsanleitungen](guides/README.de.md) · [Online-Dokumentation](https://cryptanio.com/de/docs.html)

## Erste Anfrage ohne API-Schlüssel

Führen Sie diesen Befehl im Stammverzeichnis des Repositorys mit Python 3.10 oder neuer aus. Zusätzliche Pakete sind nicht erforderlich.

```sh
python3 clients/python/health.py
```

Der Client ruft `GET /v1/health` auf und gibt den Dienststatus als JSON aus. Prüfen Sie vor einer Simulation, ob `capabilities` den Eintrag `sandbox_v1` enthält.

## Client auswählen

Die Anleitung für jede Sprache zeigt, wie Sie den Client einrichten und dieselbe Statusabfrage ausführen.

| Client | Voraussetzungen |
| --- | --- |
| [Python](clients/python/README.de.md) | Python 3.10+ |
| [Node.js](clients/node/README.de.md) | Node.js 18+ |
| [TypeScript](clients/typescript/README.de.md) | Node.js 24.3+ |
| [PHP](clients/php/README.de.md) | PHP 8.1+, cURL |
| [Go](clients/go/README.de.md) | Go 1.22+ |
| [Rust](clients/rust/README.de.md) | Rust 2021, Cargo, reqwest 0.12, serde_json 1 |
| [Java](clients/java/README.de.md) | JDK 17+, Gson |
| [C#](clients/csharp/README.de.md) | .NET 10 |
| [Bash](clients/bash/README.de.md) | Bash 3.2+, curl 8.4+, jq 1.6+ |

## Integrationsanleitungen

Jede Anleitung enthält ein Beispiel, das ohne Zugangsdaten läuft, und lokal wiederholbare Tests.

- [ETH-Zahlungen mit Python und Flask annehmen](guides/python-crypto-payments/README.de.md)
- [Eine Rechnung mit einem Telegram-Bot testen](guides/telegram-payment-bot/README.de.md)
- [Eine Bestellung per signiertem Webhook nur einmal bestätigen](guides/webhook-order-confirmation/README.de.md)

**[Alle 10 Anleitungen](guides/README.de.md)**

## Zahlung testen

1. Erstellen Sie einen [Testschlüssel](docs/de/authentication.md) mit den erforderlichen Berechtigungen. Bewahren Sie ihn auf Ihrem Server auf. Live und Sandbox verwenden beide `https://api.cryptanio.com/v1`. Mit `ck_test_…` wählen Sie die Sandbox, mit `ck_live_…` den Live-Betrieb.
2. Erstellen Sie in der [Sandbox](docs/de/sandbox.md) eine Rechnung mit festgelegter Zahlungsart. Simulieren Sie eine Zahlung mit `POST /v1/simulate` und prüfen Sie den Rechnungsstatus. **Senden Sie niemals Geld an eine Testadresse.**
3. Testen Sie die [Webhook-Zustellung](docs/de/webhooks.md). Prüfen Sie die Signatur anhand des unveränderten Anfrageinhalts und verarbeiten Sie jede `event_id` nur einmal.

## Vor der ersten echten Zahlung

- **Doppelte Rechnungen vermeiden.** Speichern Sie den Inhalt der Anfrage und den `Idempotency-Key` vor dem Senden. Verwenden Sie nach einer Zeitüberschreitung für den nächsten Versuch denselben Inhalt und denselben Schlüssel.
- **Zahlungsdaten unverändert übernehmen.** Behalten Sie Beträge als Zeichenketten bei. Wenn die API `payment_route` zurückgibt, zeigen Sie das Tag, das Memo, den Kommentar oder die Referenz genau wie in der Antwort an.
- **Zahlung auf dem Server bestätigen.** Prüfen Sie den Rechnungsstatus, bevor Sie die Bestellung ausliefern. Käufer können auch ohne Zahlung von der Bezahlseite zurückkehren.

## Ressourcen für die Integration

[Fehler und Wiederholungsversuche](docs/de/errors.md) · [Limits](docs/de/limits.md) · [Häufige Fragen](docs/de/faq.md) · [Integrationsanleitung für KI](ai/integration.de.md) · [MCP](https://cryptanio.com/de/mcp/)

[Mitwirken und testen](CONTRIBUTING.de.md) · [Sicherheit](SECURITY.de.md) · [Änderungsprotokoll](CHANGELOG.de.md) · [Support](https://cryptanio.com/de/contact/)

© 2026 Cryptanio. Die [MIT-Lizenz](LICENSE) gilt für den Clientcode, die Beispiele und die Dokumentation. Für den Dienst gelten die [Nutzungsbedingungen von Cryptanio](https://cryptanio.com/de/terms/).
