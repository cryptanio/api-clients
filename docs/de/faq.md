# Häufige Fragen

[English](../faq.md) · [简体中文](../zh-CN/faq.md) · [Español](../es/faq.md) · [Português](../pt/faq.md) · **Deutsch** · [Français](../fr/faq.md) · [Русский](../ru/faq.md) · [한국어](../ko/faq.md) · [日本語](../ja/faq.md)

[Startseite](../../README.de.md) · [Schnellstart](quick-start.md) · [API-Referenz](api.md) · [Beispiele](../../examples/README.de.md)

## Kann ich das ohne Konto testen?

Status und Netzwerke sind öffentlich. Für simulierte Zahlungen brauchen Sie einen Testschlüssel.

## Welchen Zahlungslink soll ich senden?

Senden Sie bei interaktiven Rechnungen die beim Erstellen erhaltene `checkout_url` unverändert an den Käufer. Später abgerufene Links erlauben nur die Ansicht.

## Bestätigt die Rückkehr vom Checkout die Zahlung?

Prüfen Sie die Rechnung per API oder über einen verifizierten Webhook. Gleichen Sie Bestellung und Zahlung vor der Lieferung ab.

## Kann ich nach einer Zeitüberschreitung erneut anfragen?

Verwenden Sie für die Rechnungserstellung und Simulation denselben Inhalt und denselben `Idempotency-Key`. Prüfen Sie bei anderen Schreibvorgängen zuerst den Zustand.

[Authentifizierung](authentication.md) · [Sandbox](sandbox.md) · [Fehler und sichere Wiederholungen](errors.md) · [Netzwerke und Limits](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
