# API-Referenz · v1

[English](../api.md) · [简体中文](../zh-CN/api.md) · [Español](../es/api.md) · [Português](../pt/api.md) · **Deutsch** · [Français](../fr/api.md) · [Русский](../ru/api.md) · [한국어](../ko/api.md) · [日本語](../ja/api.md)

[Startseite](../../README.de.md) · [Schnellstart](quick-start.md) · [Beispiele](../../examples/README.de.md)

[Authentifizierung](authentication.md) · [Sandbox](sandbox.md) · [Fehler und sichere Wiederholungen](errors.md) · [Netzwerke und Limits](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

| HTTP | Node.js · TypeScript · PHP · Java · Bash | Python · Rust | Go | C# |
| --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/de/docs/reference/create-watch/) | `createWatch` | `create_watch` | `CreateWatch` | `CreateWatchAsync` |
| [GET /v1/watches](https://cryptanio.com/de/docs/reference/list-watches/) | `listWatches` | `list_watches` | `ListWatches` | `ListWatchesAsync` |
| [GET /v1/watches/{id}](https://cryptanio.com/de/docs/reference/get-watch/) | `getWatch` | `get_watch` | `GetWatch` | `GetWatchAsync` |
| [DELETE /v1/watches/{id}](https://cryptanio.com/de/docs/reference/delete-watch/) | `deleteWatch` | `delete_watch` | `DeleteWatch` | `DeleteWatchAsync` |
| [GET /v1/events](https://cryptanio.com/de/docs/reference/list-events/) | `listEvents` | `list_events` | `ListEvents` | `ListEventsAsync` |
| [GET /v1/payments](https://cryptanio.com/de/docs/reference/list-payments/) | `listPayments` | `list_payments` | `ListPayments` | `ListPaymentsAsync` |
| [POST /v1/invoices](https://cryptanio.com/de/docs/reference/create-invoice/) | `createInvoice` | `create_invoice` | `CreateInvoice` | `CreateInvoiceAsync` |
| [GET /v1/invoices](https://cryptanio.com/de/docs/reference/list-invoices/) | `listInvoices` | `list_invoices` | `ListInvoices` | `ListInvoicesAsync` |
| [GET /v1/invoices/{id}](https://cryptanio.com/de/docs/reference/get-invoice/) | `getInvoice` | `get_invoice` | `GetInvoice` | `GetInvoiceAsync` |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/de/docs/reference/cancel-invoice/) | `cancelInvoice` | `cancel_invoice` | `CancelInvoice` | `CancelInvoiceAsync` |
| [POST /v1/endpoints](https://cryptanio.com/de/docs/reference/create-endpoint/) | `createEndpoint` | `create_endpoint` | `CreateEndpoint` | `CreateEndpointAsync` |
| [GET /v1/endpoints](https://cryptanio.com/de/docs/reference/list-endpoints/) | `listEndpoints` | `list_endpoints` | `ListEndpoints` | `ListEndpointsAsync` |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/de/docs/reference/delete-endpoint/) | `deleteEndpoint` | `delete_endpoint` | `DeleteEndpoint` | `DeleteEndpointAsync` |
| [GET /v1/stream](https://cryptanio.com/de/docs/reference/stream-events/) | `streamEvents` | `stream_events` | `StreamEvents` | `StreamEventsAsync` |
| [GET /v1/health](https://cryptanio.com/de/docs/reference/get-health/) | `getHealth` | `get_health` | `GetHealth` | `GetHealthAsync` |
| [GET /v1/chains](https://cryptanio.com/de/docs/reference/list-chains/) | `listChains` | `list_chains` | `ListChains` | `ListChainsAsync` |
| [POST /v1/simulate](https://cryptanio.com/de/docs/reference/simulate/) | `simulate` | `simulate` | `Simulate` | `SimulateAsync` |

## Monitoring-Überwachungen

Eine Überwachung gehört zu einem Monitoring-Projekt. Dieselbe Adresse lässt sich in mehreren Projekten mit eigenen Richtungs- und Asset-Regeln verwenden. Adressbuchlisten und Address Sources in Account verbinden; diese REST API stellt deren Verwaltungsbefehle nicht bereit.

Liste nach absteigender ID. Falls `next_before` vorhanden, in nächster Anfrage als `before` senden, Projekt und Filter beibehalten. `limit` standardmäßig 50, höchstens 200. IDs als Zeichenfolgen speichern. Entfernte Überwachungen verlassen aktive Liste; Adresse bleibt in anderen Projekten und Adressbuch.

## Ereignisse und Verlauf

`/v1/events` liefert dienstübergreifend für Schlüssel verfügbare Ereignisse; `/v1/payments` ist auf Payments begrenzt. Filter: project, address, chain, type, watch_id, tx_id. `before` ist ID-Cursor, kein Datum; kein from/to-Filter. `next_before` ruft nächste Seite ab.

Erkannte Ereignisse sind bis zu 30 Tage verfügbar. Dies ist kein Archiv aller zugestellten Nachrichten: notice und webhook.test sind darüber nicht garantiert wiederherstellbar. REST Event hat ein eigenes, von Webhooks getrenntes Schema; innerhalb von v1 können Felder hinzukommen.

## Zahlungs- und Rechnungszustände

Blockchain-Zahlungsstatus und Bestellstatus unterscheiden sich. payment.pending bezeichnet Erkennung vor ausreichender Bestätigung; payment.confirmed bedeutet, dass die Bestätigungsregel des Netzwerks/Projekts erfüllt ist; payment.rolled_back meldet eine Rücknahme. Bestellungen nicht bei pending, ausgehenden Abbuchungen oder simulierten Ereignissen erfüllen.

| Rechnung | Bedeutung |
| --- | --- |
| pending | Zahlung ausstehend |
| seen | Zahlung erkannt, Bestätigung steht aus |
| partial | Teil erhalten; Teilzahlungsrichtlinie des Projekts gilt |
| paid | Zahlung akzeptiert |
| underpaid | Unterzahlung erfordert Entscheidung |
| overpaid | Überzahlung erfordert Entscheidung nach geltender Richtlinie |
| late | Zahlung nach Fristablauf erfordert Entscheidung |
| expired | Zahlungsfrist abgelaufen |
| canceled | Rechnung storniert; Datensatz bleibt lesbar |

`needs_decision` ist bei underpaid, overpaid und late vorhanden. In Account lösen. Reorg und erneute Aufnahme können neue Übergänge und neue `payment.revision` erzeugen; confirmed ist keine bedingungslose Garantie gegen künftige Änderungen.

## SSE-Stream

SSE dient serverseitiger Integration und Live-Anzeige; keine Garantie für Zustellung oder Nachholung. Serverseitigen HTTP-Client mit Bearer-Header nutzen. Browser-EventSource kann diesen nicht senden; API-Schlüssel nicht in Browsercode oder Querystring setzen.

Nachrichten nutzen event: payment und eigenes StreamEvent-Format, nicht webhook v1 oder REST Event. Kommentare beginnen mit Doppelpunkt; Heartbeats etwa alle 20 Sekunden. retry: 5000 ist ein Wiederverbindungshinweis. Nach Trennung verfügbare Blockchain-Ereignishistorie über events abrufen.

[Webhook-Ereignisse](webhooks.md)

## API-Versionen

Referenz beschreibt `v1` in Release `1.1.3 27`; aktualisiert 2026-11-17. Vor neuen Funktionen installiertes Release über `GET /v1/health` prüfen. Dokumentationsversion bestätigt kein Deployment.

| Öffentliche API | Vertrag |
| --- | --- |
| `https://api.cryptanio.com` | `/v1` |

`/v1` für stabile Integrationen nutzen. Unversionierter Pfad wählt aktuellen stabilen Vertrag der Umgebung; unbekanntes `/vN` liefert `404`. `X-API-Version` bezeichnet den Vertrag; `X-Server-Version` und `health.version` das Produktrelease, keinen anderen API-Vertrag.

[OpenAPI 3.1 herunterladen](https://cryptanio.com/openapi.json)
