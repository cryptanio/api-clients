# Zahlungsereignisse in Echtzeit anzeigen

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Alle Anleitungen](../README.de.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API-Referenz](../../docs/de/api.md)

Verbinden Sie den Server Ihres Dashboards über Server-Sent Events (SSE) mit `GET /v1/stream`. Das Beispiel gibt nur ID und Typ eines Ereignisses aus. Der Bearer-Schlüssel gehört weder in den Browsercode noch in eine URL.

## Lokal ausführen

Verwenden Sie Node.js ab Version 18. Führen Sie beide Befehle im Stammverzeichnis des Repositorys aus. Demo und Tests laufen ohne zusätzliche Pakete, API-Schlüssel oder Netzwerkzugriff.

```sh
node guides/realtime-events/main.mjs
node --test guides/realtime-events/main.test.mjs
```

Die Demo gibt `payment.pending` für Ereignis `201`, `payment.confirmed` für `202` und schließlich `{"received":2}` aus. Ein UTF-8-Zeichen ist absichtlich auf zwei Datenblöcke verteilt.

## So funktioniert der Code

`streamEvents()` liefert Bytes. Ein Block kann einen Teil eines Zeichens oder mehrere Nachrichten enthalten. Die Funktion `consume` verwendet durchgehend denselben `TextDecoder`. Sie erkennt LF, CR und CRLF und verbindet mehrere `data:`-Zeilen mit einem Zeilenumbruch. Erst eine Leerzeile schließt den Datensatz ab.

Der Parser ignoriert Kommentare, die die Verbindung aktiv halten, und liest JSON aus Nachrichten mit `event: payment`. Das Format ist `StreamEvent`. Welche Änderung vorliegt, steht in `event_type`. Das Objekt `payment` kann fehlen.

## In der Sandbox testen

Speichern Sie `CRYPTANIO_API_KEY` auf dem Server. Das Beispiel akzeptiert nur Schlüssel mit dem Präfix `ck_test_…`. Es sendet den Schlüssel erst, wenn `GET /v1/health` die Funktion `sandbox_v1` meldet.

Geben Sie dem Schlüssel die Berechtigung `stream` für Ihr Testprojekt. Starten Sie zuerst den Empfang und simulieren Sie dann im Konto eine Zahlung für dieses Projekt.

```sh
node guides/realtime-events/main.mjs --sandbox
```

Der Empfang endet nach drei Nachrichten, nach 60 Sekunden oder mit Strg+C. Sie können auch im Callback `false` zurückgeben. Der Code bricht das Lesen ab und gibt den Stream frei. Ein Zählerstand von null bedeutet, dass in dieser Sitzung kein vollständiger passender Datensatz eingetroffen ist.

**Überweisen Sie niemals Geld an eine Testadresse. Benachrichtigungen aus der Sandbox können echte Empfänger erreichen.**

## Grenzen und Fehlerbehebung

Ungültiges JSON oder UTF-8 sowie Nachrichten mit mehr als 65.536 Zeichen beenden das Lesen. Ein unvollständiger letzter Datensatz wird verworfen. Prüfen Sie bei HTTP `403` die Berechtigungen. Der Client verbindet sich nicht automatisch neu. `retry: 5000` empfiehlt fünf Sekunden Wartezeit. Eine erneute Zustellung über `Last-Event-ID` ist nicht möglich. Rufen Sie nach einem Abbruch den verfügbaren Verlauf mit `listEvents` ab und filtern Sie Duplikate anhand der `event_id` heraus. Prüfen Sie vor der Auslieferung zusätzlich den Rechnungsstatus.

[Authentifizierung](../../docs/de/authentication.md) · [Sandbox](../../docs/de/sandbox.md) · [Fehler und Wiederholungen](../../docs/de/errors.md)

[Cryptanio Wiki · Was Transaktionsbestätigungen bedeuten](https://cryptanio.com/de/wiki/transaktionsbestaetigungen/)
