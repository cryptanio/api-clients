# Integrationsanleitung für KI-Assistenten

[English](integration.md) · [简体中文](integration.zh-CN.md) · [Español](integration.es.md) · [Português](integration.pt.md) · **Deutsch** · [Français](integration.fr.md) · [Русский](integration.ru.md) · [한국어](integration.ko.md) · [日本語](integration.ja.md)

[Startseite](../README.de.md) · [Schnellstart](../docs/de/quick-start.md) · [API-Referenz](../docs/de/api.md) · [Beispiele](../examples/README.de.md)

Verwenden Sie diese Hinweise für die Integration von Cryptanio in eine Serveranwendung.

Beginnen Sie mit Lesezugriffen. Holen Sie vor dem Erstellen oder Ändern von Ressourcen eine ausdrückliche Zustimmung ein. Fordern Sie niemals Schlüssel im Chat an.

[OpenAPI 3.1](../openapi/openapi.json) · [Docs](https://cryptanio.com/de/docs.md) · [llms.txt](https://cryptanio.com/docs/llms.txt) · [MCP](https://cryptanio.com/de/mcp/)

## Authentifizierung

Senden Sie `Authorization: Bearer <API_KEY>` von Ihrem Server. Erstellen Sie unter [Account → API keys](https://account.cryptanio.com/api-keys) einen Live- oder Sandbox-Schlüssel, begrenzt auf benötigte Projekte und Aktionen. Nutzen Sie Sandbox für Integrationstests.

Live und Sandbox teilen API-Adresse und v1-Vertrag. Ein Testschlüssel wählt isolierte Testdaten. Der Antwortheader X-Cryptanio-Mode zeigt den Modus. Zuerst sandbox_v1 in health.capabilities prüfen; die Dokumentationsversion beweist keine Bereitstellung.

## Payments-Rechnungen

Verwenden Sie für die Rechnungserstellung und Simulation denselben Inhalt und denselben `Idempotency-Key`. Prüfen Sie bei anderen Schreibvorgängen zuerst den Zustand.

Senden Sie bei interaktiven Rechnungen die beim Erstellen erhaltene `checkout_url` unverändert an den Käufer. Später abgerufene Links erlauben nur die Ansicht.

Prüfen Sie die Rechnung per API oder über einen verifizierten Webhook. Gleichen Sie Bestellung und Zahlung vor der Lieferung ab.

Zeigen Sie dem Käufer das zurückgegebene Netzwerk, den Vermögenswert, die Adresse, `amount` und die Frist. Wenn `payment_route` vorhanden ist, übergeben Sie dessen `kind` und den genauen Zeichenkettenwert `value`: destination_tag, memo, comment oder reference ist nötig, um die Zahlung dieser Rechnung zuzuordnen. Das Bestellfeld `reference` ist davon getrennt.

## Signaturen prüfen

HMAC vor JSON-Parsing über ursprüngliche Inhaltsbytes einschließlich Leerzeichen und Zeilenumbrüchen prüfen. Frischeprüfung begrenzt Replay, ersetzt aber keine dauerhafte event_id-Deduplizierung. Beispiele akzeptieren nur Hexsignaturen mit 64 Zeichen und Zeitstempel innerhalb von 300 Sekunden der Serverzeit. Geheimnis des konkreten Webhook-Ziels nutzen.

Zustellung erfolgt mindestens einmal: Ereignisse können mehrfach ankommen. Nach Signaturprüfung innerhalb der Integration anhand von `event_id` deduplizieren. Verarbeitung und Geschäftsänderung in einer Datenbanktransaktion speichern. tx_id/address/asset ersetzt event_id nicht: Dieser Schlüssel fasst verschiedene Übergänge, Richtungen und Projekte zusammen.

[Authentifizierung](../docs/de/authentication.md) · [Sandbox](../docs/de/sandbox.md) · [Fehler und sichere Wiederholungen](../docs/de/errors.md) · [Netzwerke und Limits](../docs/de/limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
