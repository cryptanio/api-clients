# Nach Zahlung einer Rechnung 30 Tage Zugang gewähren

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Alle Anleitungen](../README.de.md) · [access.mjs](access.mjs) · [access.test.mjs](access.test.mjs) · [Node.js SDK](../../clients/node/README.de.md) · [Sandbox](../../docs/de/sandbox.md)

Ein Leser zahlt 0,01 ETH für 30 Tage Zugang. Ihre Anwendung berechnet das Ablaufdatum anhand bezahlter Rechnungen. Es gibt keine automatische Abbuchung von der Wallet. Pay und die integrierten Abonnements von Cryptanio sind in der Sandbox nicht verfügbar.

## Lokal ausführen

Führen Sie die Befehle im Stammverzeichnis des Repositorys aus. Node.js 24 LTS benötigt keine weiteren Pakete. Die Demos verwenden lokale Daten und laufen ohne API-Schlüssel.

```sh
node guides/subscription-access/access.mjs
node --test guides/subscription-access/access.test.mjs
```

Die erste Prüfung ergibt `granted`, die Wiederholung `duplicate`. Im Beispiel gilt der Zugang nach der Zahlung am 1. Januar bis zum 31. Januar um 12:00 UTC. SQLite erfasst jede Rechnung nur einmal. Bei frühzeitiger Verlängerung kommen 30 Tage zur bisherigen Laufzeit hinzu. Nach Ablauf beginnt der neue Zeitraum mit der Zahlung.

## In der Sandbox testen

Erstellen Sie in der Sandbox eine Rechnung über 0,01 ETH auf Ethereum mit einer eigenen `reference` für diesen Zeitraum. Simulieren Sie eine bestätigte Zahlung. Setzen Sie `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` und `CRYPTANIO_REFERENCE` aus der gespeicherten Bestellung. Hinterlegen Sie in `CRYPTANIO_API_KEY` einen `ck_test_`-Schlüssel mit Lesezugriff auf `invoices`.

```sh
node guides/subscription-access/access.mjs --sandbox
```

Der Befehl ruft die Rechnung zweimal ab. Sie muss den Status `paid` haben und darf keine Entscheidung erfordern. Der erhaltene Betrag `paid` muss genau mit `amount_raw` übereinstimmen. Bei `hold` verlängert sich der Zugang nicht. Prüfen Sie bei Fehlern Bestellung, Betrag und UTC-Zeit des Servers. Die Demo speichert Daten im Arbeitsspeicher. Nutzen Sie in Ihrer Anwendung eine dauerhafte Datenbank und verknüpfen Sie Bestellung und Konto serverseitig.

**Lassen Sie Zugangsdaten auf dem Server. Überweisen Sie nie Geld an eine Testadresse. Benachrichtigungen aus der Sandbox können echte Empfänger erreichen.**

[Cryptanio Wiki · Kryptozahlungen für ein Abonnement annehmen](https://cryptanio.com/de/wiki/kryptozahlungen-fuer-abonnements-annehmen/)
