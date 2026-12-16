# Zahlungen vor und nach Ablauf einer Rechnung testen

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Alle Anleitungen](../README.de.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API-Referenz](../../docs/de/api.md)

Prüfen Sie, wie Ihr Bestellsystem mit einer rechtzeitigen und einer verspäteten Zahlung umgeht. Jedes Szenario verwendet eine eigene Rechnung mit festem Betrag. Die Simulation erzeugt keine Blockchain-Transaktion.

## Lokal ausführen

Verwenden Sie Node.js ab Version 18. Führen Sie beide Befehle im Stammverzeichnis des Repositorys aus. Demo und Tests laufen ohne zusätzliche Pakete, API-Schlüssel oder Netzwerkzugriff.

```sh
node guides/sandbox-payments/main.mjs
node --test guides/sandbox-payments/main.test.mjs
```

Rechnung `301` wechselt von `seen` zu `paid`. Für Rechnung `302` zeigt die Demo `current_status: "late"` und `needs_decision: true`. In Ihrem Projekt hängt das Ergebnis von den Regeln für verspätete Zahlungen ab.

## So funktioniert der Code

Nach `createInvoice` prüft der Code Projekt, Rechnungs-ID und das Feld `sandbox`. Er ruft `simulate` mit `payment.pending` auf und speichert die zurückgegebene `transaction_id`. Übergeben Sie dieselbe ID bei `payment.confirmed`, um diese Zahlung zu bestätigen. Ohne die ID beginnt eine zweite Zahlung.

Jeder Schreibvorgang hat einen eigenen `Idempotency-Key` aus der Lauf-ID, dem Szenario und dem Schritt. Bei einer Wiederholung kann eine gespeicherte Antwort mit `replayed: true` zurückkommen. Abschließend fragt `getInvoice` den aktuellen Zustand gesondert ab.

## In der Sandbox testen

Speichern Sie `CRYPTANIO_API_KEY` auf dem Server. Das Beispiel akzeptiert nur Schlüssel mit dem Präfix `ck_test_…`. Es sendet den Schlüssel erst, wenn `GET /v1/health` die Funktion `sandbox_v1` meldet.

Erlauben Sie Schreibzugriff und geben Sie `invoices` und `simulation` frei. Wählen Sie ein Zahlungsprojekt mit Testadresse. Setzen Sie `CRYPTANIO_PROJECT_ID`, den Netzwerkcode `CRYPTANIO_CHAIN` (etwa `ethereum`) und `CRYPTANIO_AMOUNT`. Geben Sie den Betrag in der nativen Währung als Zeichenkette wie `0.01` an.

Speichern Sie diese Werte und eine eindeutige `CRYPTANIO_RUN_ID` vor dem Start. Verwenden Sie 16 bis 60 ASCII-Buchstaben, Ziffern, Bindestriche oder Unterstriche. Der Befehl erstellt die Rechnung und simuliert beide Zahlungsschritte.

```sh
node guides/sandbox-payments/main.mjs --sandbox
```

Für eine verspätete Zahlung speichern Sie eine neue Lauf-ID und führen `node guides/sandbox-payments/main.mjs --sandbox late` aus. Das Beispiel erzeugt eine eigene Rechnung und sendet `action: "late"` ohne Zeit- oder Ereignisvorgabe. Prüfen Sie `current_status`. Falls `needs_decision` auf `true` steht, prüfen Sie die Rechnung im Konto.

**Überweisen Sie niemals Geld an eine Testadresse. Benachrichtigungen aus der Sandbox können echte Empfänger erreichen.**

## Grenzen und Fehlerbehebung

Wiederholen Sie nach einer Zeitüberschreitung denselben Befehl mit den gespeicherten Werten und derselben Lauf-ID. Eine neue ID kann eine zweite Rechnung erzeugen. Prüfen Sie bei HTTP `409` die ursprünglichen Parameter und verfügbare Adressen. Warten Sie bei `429` die in `Retry-After` angegebene Zeit ab. Das Beispiel löst keine Lieferung aus. Interaktive Bezahlseiten und Abonnements sind in der Sandbox nicht verfügbar.

[Authentifizierung](../../docs/de/authentication.md) · [Sandbox](../../docs/de/sandbox.md) · [Fehler und Wiederholungen](../../docs/de/errors.md)

[Cryptanio Wiki · Warum eine Bestellung nach dem Senden von Kryptowährung unbezahlt bleibt](https://cryptanio.com/de/wiki/bestellung-nach-kryptozahlung-nicht-bezahlt/)
