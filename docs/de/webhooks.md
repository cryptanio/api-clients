# Webhook-Ereignisse

[English](../webhooks.md) · [简体中文](../zh-CN/webhooks.md) · [Español](../es/webhooks.md) · [Português](../pt/webhooks.md) · **Deutsch** · [Français](../fr/webhooks.md) · [Русский](../ru/webhooks.md) · [한국어](../ko/webhooks.md) · [日本語](../ja/webhooks.md)

[Startseite](../../README.de.md) · [Schnellstart](quick-start.md) · [API-Referenz](api.md) · [Beispiele](../../examples/README.de.md)

## Signaturen prüfen

HMAC vor JSON-Parsing über ursprüngliche Inhaltsbytes einschließlich Leerzeichen und Zeilenumbrüchen prüfen. Frischeprüfung begrenzt Replay, ersetzt aber keine dauerhafte event_id-Deduplizierung. Beispiele akzeptieren nur Hexsignaturen mit 64 Zeichen und Zeitstempel innerhalb von 300 Sekunden der Serverzeit. Geheimnis des konkreten Webhook-Ziels nutzen.

[Node.js](../../examples/webhooks/webhook-node.mjs) · [Go](../../examples/webhooks/webhook-go.go)

Zustellung erfolgt mindestens einmal: Ereignisse können mehrfach ankommen. Nach Signaturprüfung innerhalb der Integration anhand von `event_id` deduplizieren. Verarbeitung und Geschäftsänderung in einer Datenbanktransaktion speichern. tx_id/address/asset ersetzt event_id nicht: Dieser Schlüssel fasst verschiedene Übergänge, Richtungen und Projekte zusammen.

`event_type` und `event_id` aus dem signierten Inhalt lesen. X-Event-Type/X-Event-Id-Header sind nicht im HMAC enthalten; bei Nutzung mit Inhalt vergleichen. Beim Aktualisieren project_id, direction und payment.revision berücksichtigen. Zustellreihenfolge nicht voraussetzen; unbekannte Typen sicher ignorieren und zur Diagnose behalten.

| Familie | Inhalt |
| --- | --- |
| payment.pending / confirmed / rolled_back | Eingehende Zahlung |
| debit.pending / confirmed / rolled_back | Ausgehende Zahlung |
| contract.approval / owner_added / owner_removed / threshold_changed / permissions_changed | contract |
| contract.rolled_back | contract |
| asset.unexpected | contract; Asset wird nicht als akzeptierte Zahlung gutgeschrieben |
| account.notice / account.notification / treasury.alarm / subscription.notice | notice.subject, notice.text |
| webhook.test | Steuerungsereignis ohne Zahlung |

`schema_version: v1` enthält je nach Ereignistyp payment, contract oder notice; webhook.test nichts davon. IDs und Beträge sind Zeichenfolgen. amount_raw enthält kleinste Einheiten; amount eine Dezimaldarstellung. Netzwerke und Assets über chains prüfen. Vollständige Objektschemata in [OpenAPI](https://cryptanio.com/openapi.json).

| Header | Bedeutung |
| --- | --- |
| X-Timestamp | Unix-Sekunden zum Signaturzeitpunkt |
| X-Signature | hex HMAC-SHA256(timestamp + '.' + raw body) |
| X-Event-Id / X-Event-Type | Mit dem signierten Inhalt vergleichen |
| X-Attempt | Versuchsnummer ab 1 |

Nach dauerhafter Ereignisannahme `2xx` zurückgeben. Versuchstimeout: 10 Sekunden. Netzwerkfehler, 408, 425, 429 und 5xx werden bis zu 24 Stunden wiederholt, mit Verzögerungen von 2 Sekunden bis 15 Minuten und Zufallsstreuung; Retry-After beachten. Keine Weiterleitungen. Andere 3xx/4xx beenden Zustellung; 410 deaktiviert Ziel und Rückstau.

## Webhook-Endpunkte

Eine öffentliche HTTPS-URL auf Port 443 für ein bestimmtes Projekt hinzufügen. Zugangsdaten, Fragmente, Weiterleitungen und nicht öffentliche Ziele sind unzulässig. Bis zu 20 Endpunkte pro Konto. Jeder hat ein eigenes Geheimnis, das nur bei der ersten Erstellung ausgegeben wird; auf Ihrem Server speichern.

[Sandbox](sandbox.md)
