# Mehrere Wallet-Adressen in einem Projekt überwachen

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Alle Anleitungen](../README.de.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API-Referenz](../../docs/de/api.md)

Erstellen Sie für Ihr Dashboard eine Übersicht der jüngsten Zahlungseingänge. Jede Zeile zeigt die letzte Änderung an einer Adresse, auch wenn eine bereits bestätigte Überweisung später rückgängig gemacht wurde. Das Beispiel berechnet keinen Kontostand.

## Lokal ausführen

Verwenden Sie Node.js ab Version 18. Führen Sie beide Befehle im Stammverzeichnis des Repositorys aus. Demo und Tests laufen ohne zusätzliche Pakete, API-Schlüssel oder Netzwerkzugriff.

```sh
node guides/wallet-monitoring/main.mjs
node --test guides/wallet-monitoring/main.test.mjs
```

Für die Überwachung `102` sind zwei Änderungen erfasst. Die jüngste ist `payment.rolled_back`. Für `101` gibt es nur ein Ereignis vom Typ `payment.pending`.

## So funktioniert der Code

Die Funktion `report` ruft `listWatches` und `listEvents` je einmal mit den gleichen Filtern für Projekt und Netzwerk auf. Sie ordnet die aktiven Überwachungen ihren IDs als Zeichenketten zu und verknüpft die Ereignisse über `watch_id`. Zwei Änderungen derselben Überweisung zählen einzeln. Eine wiederholte `event_id` zählt nur einmal.

Die API liefert neue Ereignisse zuerst. Der erste passende Eintrag je Adresse bestimmt daher `latest`. Ausgänge und Einträge ohne eingehende Zahlung werden übersprungen. Adressen ohne passende Ereignisse bleiben mit `changes: 0` sichtbar.

## In der Sandbox testen

Speichern Sie `CRYPTANIO_API_KEY` auf dem Server. Das Beispiel akzeptiert nur Schlüssel mit dem Präfix `ck_test_…`. Es sendet den Schlüssel erst, wenn `GET /v1/health` die Funktion `sandbox_v1` meldet.

Setzen Sie `CRYPTANIO_PROJECT_ID` auf die ID des Monitoring-Projekts und `CRYPTANIO_CHAIN` auf den Netzwerkcode, etwa `ethereum`. Erlauben Sie dem Schlüssel Lesezugriff auf `watches` und `events`. Fügen Sie im Konto zwei Testadressen hinzu und simulieren Sie eine Zahlung an eine davon. Dieser Befehl liest nur Daten.

```sh
node guides/wallet-monitoring/main.mjs --sandbox
```

Um eine Adresse per API hinzuzufügen, erlauben Sie Schreibzugriff auf `watches`, setzen Sie `CRYPTANIO_ADDRESS` und führen Sie `node guides/wallet-monitoring/main.mjs --sandbox add` einmal je Adresse aus. Speichern Sie die zurückgegebene `watch_id`. Das Beispiel verwendet die native Währung des Netzwerks. Prüfen Sie nach einer Zeitüberschreitung zuerst die Adressliste im Konto.

**Überweisen Sie niemals Geld an eine Testadresse. Benachrichtigungen aus der Sandbox können echte Empfänger erreichen.**

## Grenzen und Fehlerbehebung

Die Übersicht umfasst bis zu 100 Überwachungen und die 50 neuesten Ereignisse im gewählten Projekt und Netzwerk. Ist `more_watches` oder `more_events` gleich `true`, übergeben Sie `next_before` aus der jeweiligen Liste als `before` und behalten Sie die Filter bei. Prüfen Sie bei einer leeren Liste das Netzwerk und das Projekt, bei HTTP `403` beide Berechtigungen und den Projektzugriff.

[Authentifizierung](../../docs/de/authentication.md) · [Sandbox](../../docs/de/sandbox.md) · [Fehler und Wiederholungen](../../docs/de/errors.md)

[Cryptanio Wiki · Mehrere Krypto-Wallets an einem Ort überwachen](https://cryptanio.com/de/wiki/mehrere-krypto-wallets-ueberwachen/)
