# Schnellstart

[English](../quick-start.md) · [简体中文](../zh-CN/quick-start.md) · [Español](../es/quick-start.md) · [Português](../pt/quick-start.md) · **Deutsch** · [Français](../fr/quick-start.md) · [Русский](../ru/quick-start.md) · [한국어](../ko/quick-start.md) · [日本語](../ja/quick-start.md)

[Startseite](../../README.de.md) · [API-Referenz](api.md) · [Beispiele](../../examples/README.de.md)

Rufen Sie `GET /v1/health` ohne Schlüssel auf. Die Abfrage liest den Status und die verfügbaren Funktionen der API, ohne Daten anzulegen.

Wählen Sie einen Befehl aus. Beim ersten Build können Abhängigkeiten heruntergeladen werden. Version und Funktionsumfang in der Antwort können sich ändern.

## Im Stammverzeichnis des Repositorys ausführen

| Client | macOS / Linux |
| --- | --- |
| [Python](../../clients/python/README.de.md) | `python3 clients/python/health.py` |
| [Node.js](../../clients/node/README.de.md) | `node clients/node/health.mjs` |
| [TypeScript](../../clients/typescript/README.de.md) | `node clients/typescript/health.mts` |
| [PHP](../../clients/php/README.de.md) | `php clients/php/health.php` |
| [Go](../../clients/go/README.de.md) | `(cd clients/go && go run ./cmd/health)` |
| [Rust](../../clients/rust/README.de.md) | `cargo run --locked --manifest-path clients/rust/Cargo.toml --example health` |
| [Java](../../clients/java/README.de.md) | `(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)` |
| [C#](../../clients/csharp/README.de.md) | `dotnet run --project clients/csharp/Health.csproj` |
| [Bash](../../clients/bash/README.de.md) | `bash clients/bash/cryptanio.sh getHealth` |

## Erwartete Antwort

```json
{
  "status": "ok",
  "version": "1.1.3 27",
  "capabilities": [
    "sandbox_v1"
  ]
}
```

## Erste Schritte

Die API ist für Ihren Server. Richten Sie Live-Dienste und Adresspools in Account ein oder wählen Sie Sandbox für Integrationstests.

- Bestätigen Sie Ihr Konto. Aktivieren Sie für Live den benötigten Dienst unter [My services](https://account.cryptanio.com/finance/services); Sandbox-Tests erfordern keinen kostenpflichtigen Dienst.
- Einen [API-Schlüssel](https://account.cryptanio.com/api-keys) mit minimalen Berechtigungen erstellen und auf Ihrem Server aufbewahren.
- Wählen Sie Ihre Aufgabe: [Adresse überwachen](https://cryptanio.com/de/docs.html#quickstart), [Rechnung erstellen](https://cryptanio.com/de/docs.html#invoices) oder [Ereignisse empfangen](https://cryptanio.com/de/docs.html#webhooks).

Die Beispiele verwenden den durch Ihren API-Schlüssel gewählten Modus. Live-Schreibvorgänge können Dienstkontingente verbrauchen. Schlüssel sind nie in Beispielen enthalten; sie werden aus Umgebungsvariablen gelesen.

[Mit Sandbox starten, ohne Kryptowährung zu senden](https://cryptanio.com/de/docs.html#sandbox)

[Authentifizierung](authentication.md) · [Sandbox](sandbox.md) · [Fehler und sichere Wiederholungen](errors.md) · [Netzwerke und Limits](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
