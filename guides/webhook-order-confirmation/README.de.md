# Eine Bestellung per signiertem Webhook nur einmal bestätigen

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Anleitungen](../README.de.md) · [Code](server.mjs) · [Tests](server.test.mjs) · [Authentifizierung](../../docs/de/authentication.md) · [Sandbox](../../docs/de/sandbox.md) · [Webhooks](../../docs/de/webhooks.md) · [Signaturprüfung](../../examples/webhooks/webhook-node.mjs)

Ein Shop erhält dieselbe Zahlungsbenachrichtigung zweimal. Der Server prüft die Signatur, fragt die aktuelle Rechnung ab und speichert in SQLite genau eine Testgutschrift. Er akzeptiert eine vorab festgelegte Sandbox-Bestellung. Es fließt kein echtes Geld und es wird keine Ware versandt.

## Wiederholte und veränderte Anfragen testen

Führen Sie die Befehle im Stammverzeichnis des Repositorys mit Node.js 24 und dem integrierten Modul `node:sqlite` aus. Sie benötigen keine zusätzlichen Pakete oder Schlüssel. Die Demo läuft im Arbeitsspeicher. Die Tests prüfen auch den HTTP-Empfang an einem lokalen Port.

```sh
node guides/webhook-order-confirmation/server.mjs
node --test guides/webhook-order-confirmation/server.test.mjs
```

Die erwarteten Ausgaben sind `200 credited`, `200 duplicate`, `401 invalid` und `Sandbox credits: 1`. Schon ein zusätzliches Leerzeichen im signierten Nachrichtentext macht die Signatur ungültig.

## Die Sandbox anbinden

1. Erstellen Sie in einem Projekt für die Zahlungsannahme eine Testrechnung mit eindeutiger `reference`. Speichern Sie Projekt-ID, Rechnungs-ID und Bestellnummer auf Ihrem Server. Übernehmen Sie diese Werte nie aus der Rücksprungadresse des Browsers.
2. Richten Sie für dieses Projekt einen separaten Sandbox-Webhook ein. Verwenden Sie eine öffentliche HTTPS-Adresse an Port 443 und leiten Sie `POST /webhook` an `127.0.0.1:8787` weiter. Lassen Sie die Rohdaten und die Signaturheader unverändert. Speichern Sie das bei der Registrierung angezeigte Webhook-Geheimnis.
3. Setzen Sie `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` und `CRYPTANIO_ORDER_REF` anhand der gespeicherten Bestellung. Erlaubt sind je 1–80 Zeichen aus Buchstaben (A–Z, a–z), Ziffern, Unterstrichen und Bindestrichen. Hinterlegen Sie in `CRYPTANIO_API_KEY` einen `ck_test_…`-Schlüssel mit Lesezugriff auf Rechnungen und in `CRYPTANIO_WEBHOOK_SECRET` das Webhook-Geheimnis.
4. Geben Sie in `CRYPTANIO_ORDER_DB` den absoluten Pfad einer eigenen SQLite-Datei an. Wählen Sie ein privates Verzeichnis außerhalb des Repositorys, in dem die Anwendung schreiben darf.

```sh
node guides/webhook-order-confirmation/server.mjs --sandbox
```

Warten Sie auf `Listening`. Simulieren Sie in Ihrem Konto eine bestätigte Zahlung für die Rechnung. Eingerichtete Empfänger können echte Testnachrichten erhalten. Wiederholen Sie die Zustellung und prüfen Sie, ob die Tabelle `sandbox_credits` weiterhin nur eine Zeile enthält. Verwenden Sie bei jedem Neustart dieselbe Datenbank. Strg+C beendet den Server.

## Was der Server prüft

Die Signatur umfasst den Zeitstempel und die ursprünglichen Bytes. Die Uhrzeit darf bis zu 300 Sekunden abweichen. Der Server akzeptiert Nachrichten bis 64 KiB. Nur ein eingehendes `payment.confirmed` für das erwartete Projekt und die erwartete Rechnung löst eine API-Abfrage aus. Die Bestellnummer muss übereinstimmen. Die Rechnung muss aus der Sandbox stammen, den Status `paid` haben und darf keine offene Entscheidung erfordern.

Ein einziger Schreibvorgang erfasst Ereignis und Gutschrift. Pro Projekt dürfen Ereignis, Rechnung und Bestellung jeweils nur einmal vorkommen. Das verhindert doppelte Gutschriften auch bei gleichzeitiger Zustellung.

## Antworten verstehen

- `401` — prüfen Sie Geheimnis, Uhrzeit und unveränderten Nachrichteninhalt. `413` bedeutet, dass die Nachricht zu groß ist.
- `204` — das Ereignis gehört nicht zu diesem Ablauf. `409` weist auf abweichende Rechnungsdaten hin.
- `200 review` — prüfen Sie die Rechnung manuell. Bei `503` liegt ein API- oder Datenbankfehler vor. Die Zustellung kann wiederholt werden.

Das Beispiel verarbeitet nur Bestätigungen. Berücksichtigen Sie Rückabwicklungen und Teilzahlungen gesondert, bevor Sie die Auslieferung automatisieren.

[Cryptanio Wiki · So bestätigen Sie die Zahlung einer Bestellung automatisch per Webhook](https://cryptanio.com/de/wiki/bestellzahlung-per-webhook-bestaetigen/)
