# USDT auf Ethereum mit PHP annehmen

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Anleitungen](../README.de.md) · [API-Referenz](../../docs/de/api.md) · [Authentifizierung](../../docs/de/authentication.md) · [Sandbox](../../docs/de/sandbox.md) · [Fehlerbehandlung](../../docs/de/errors.md)

Erstellen Sie eine Rechnung über `12.50 USDT` für einen Fotodruck. Am Beispiel eines ERC-20-Tokens auf Ethereum erfahren Sie, warum der Rechnungsbetrag leicht vom Bestellpreis abweichen kann und wie PHP beide Beträge prüft.

[public/index.php](public/index.php) · [checkout.php](checkout.php) · [PHP SDK](../../clients/php/README.de.md) · [Lokale Tests](test_checkout.py)

## Den Ablauf ohne Schlüssel testen

Sie benötigen PHP ab Version 8.1 mit cURL und aktivierten Sitzungen. Die Tests nutzen zusätzlich die Standardbibliothek von Python ab Version 3.10. Führen Sie die Befehle im Stammverzeichnis des Repositorys aus. Mit `-t` ist nur das Verzeichnis `public` im Browser erreichbar. SDK und Serverlogik bleiben außerhalb. Für die Demo benötigen Sie weder einen Schlüssel noch eine externe API.

```sh
python3 guides/php-usdt-payments/test_checkout.py
CRYPTANIO_MODE=demo php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

Öffnen Sie `http://127.0.0.1:8052/`. Klicken Sie auf **Create test invoice**. Der Status wechselt zu `pending`. Klicken Sie auf **Simulate payment** und anschließend auf **Check status**. Der Status bleibt `paid`. Die Simulation läuft lokal. Es wird weder Geld überwiesen noch eine Bestellung ausgeliefert.

## So prüft der Server die Rechnung

Das Formular übermittelt eine Aktion und ein Token zum Schutz vor gefälschten Anfragen. PHP speichert die geprüften Rechnungsdaten in der Sitzung. In der Demo ist `asked` gleich `12.5` und `amount` gleich `12.500001`. Eine Abweichung um die kleinste Einheit kann zwei Rechnungen unterscheidbar machen. Löschen Sie das Sitzungscookie, um die Demo zu wiederholen.

Bevor der Server den API-Schlüssel verwendet, prüft er, ob `GET /v1/health` den Eintrag `sandbox_v1` zurückgibt. Das SDK erstellt die Rechnung mit `POST /v1/invoices`. **Check status** ruft `GET /v1/invoices/{id}` mit der gespeicherten ID auf. Der Browser kann weder den Betrag ändern noch die Bestellung als bezahlt markieren.

`units()` ergänzt den Nachkommateil auf sechs Stellen und kommt ohne Gleitkommazahlen aus. Die Demorechnung umfasst `12500001` kleinste Einheiten. `verifyInvoice()` vergleicht `asked` mit dem Bestellpreis, prüft `amount_raw` und gleicht bei einer Aktualisierung den Betrag mit der ursprünglichen Rechnung ab. Andere Netzwerke können eine andere Genauigkeit verwenden.

Der Server prüft Rechnungs-ID, Projekt, Bestellreferenz, Netzwerk, Vermögenswert und `sandbox: true`. Den Status `paid` akzeptiert er nur, wenn der eingegangene Betrag im Feld `paid` in kleinsten Einheiten mit `amount_raw` übereinstimmt. Prüfen Sie Teilzahlungen, verspätete Zahlungen und Überzahlungen gesondert. Auch ein Rechnungsbetrag unter dem Bestellpreis oder eine als `needs_decision` gekennzeichnete Zahlung wird abgelehnt.

## Die Sandbox anbinden

Beenden Sie die Demo mit `Ctrl+C`. Wählen Sie in der Sandbox ein Zahlungsprojekt mit einer Ethereum-Testadresse für USDT. Setzen Sie die Umgebungsvariablen ausschließlich auf dem Server. Halten Sie Zugangsdaten aus Quellcode, URLs und Shell-Verlauf heraus.

- `CRYPTANIO_API_KEY` — Ein Schlüssel mit dem Präfix `ck_test_…` und der Berechtigung, Rechnungen im Projekt zu lesen und zu erstellen. Live-Schlüssel werden abgelehnt.
- `CRYPTANIO_PROJECT_ID` — Die ID des Sandbox-Projekts als Zeichenkette.
- `CRYPTANIO_IDEMPOTENCY_KEY` — Ein eindeutiger Vorgangsschlüssel für diese Bestellung mit 16 bis 80 ASCII-Buchstaben, Ziffern, Binde- oder Unterstrichen. Speichern Sie ihn vor dem ersten Versuch zusammen mit der Anfrage. Jede neue Bestellung benötigt einen eigenen Schlüssel.

Starten Sie den Server erneut und aktivieren Sie dabei ausdrücklich die Sandbox.

```sh
CRYPTANIO_MODE=sandbox php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

Klicken Sie auf **Create test invoice**. Suchen Sie die Rechnung in Ihrem Sandbox-Konto anhand der ID und simulieren Sie eine bestätigte Zahlung über den vollen Rechnungsbetrag. Klicken Sie anschließend auf **Check status**. Die Anwendung zeigt keine Zahlungsadresse an. **Überweisen Sie kein Geld.** In der Sandbox eingerichtete Empfänger können echte Benachrichtigungen erhalten.

## Fehler beheben

Bei `403` oder `409` nach dem Absenden laden Sie die Seite neu. Bei `502` oder `unverified` prüfen Sie Projekt, Zugriffsrechte, Testadresse und Rechnung im Konto. Ging die Antwort beim Erstellen verloren, senden Sie dieselbe Anfrage mit demselben Schlüssel erneut. Nach einer Zeitüberschreitung ist das Ergebnis zunächst unbekannt.

Betreiben Sie den Entwicklungsserver nur lokal und für eine Bestellung. Ein Shop benötigt eine Benutzeranmeldung, dauerhaft gespeicherte Bestellungen und eine atomare Transaktion, die eine doppelte Auslieferung verhindert. Eine Sandbox-Zahlung ist kein Nachweis für einen echten Zahlungseingang.

[Cryptanio Wiki · So nehmen Sie USDT-Zahlungen auf Ihrer Website an](https://cryptanio.com/de/wiki/usdt-zahlungen-website-annehmen/)
