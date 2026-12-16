# Eine Rechnung mit einem Telegram-Bot testen

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Anleitungen](../README.de.md) · [Code](bot.mjs) · [Tests](bot.test.mjs) · [Authentifizierung](../../docs/de/authentication.md) · [Sandbox](../../docs/de/sandbox.md)

Ein Kunde bestellt eine Tasse. Der Bot stellt eine Testrechnung über 0,01 ETH aus, simuliert die Überweisung und prüft den Rechnungsstatus. Er verschickt keine Wallet-Adresse, nimmt kein Geld entgegen und veranlasst keinen Versand. Für den Verkauf digitaler Waren und Dienstleistungen innerhalb von Telegram müssen Sie [Telegram Stars](https://core.telegram.org/bots/payments-stars) verwenden.

## Den Dialog offline ausprobieren

Führen Sie die Befehle mit Node.js 24 im Stammverzeichnis des Repositorys aus. Sie benötigen weder zusätzliche Pakete noch ein Konto oder Zugangsdaten. Die Demo simuliert beide Dienste. Die Tests prüfen den Node.js-Client auch mit einem lokalen HTTP-Server.

```sh
node guides/telegram-payment-bot/bot.mjs
node --test guides/telegram-payment-bot/bot.test.mjs
```

Nach `/invoice` sehen Sie `pending`, nach `/simulate` erscheint `paid`. Der Dialog verwendet Beispieldaten. Es gehen keine Nachrichten an Telegram.

## Eine Sandbox-Rechnung ohne Telegram erstellen

In diesem Schritt werden Daten in Cryptanio gespeichert. In der Sandbox eingerichtete Empfänger können echte Benachrichtigungen erhalten. Fügen Sie einem Projekt für die Zahlungsannahme eine Ethereum-Testadresse hinzu und setzen Sie auf dem Server die folgenden Umgebungsvariablen.

- `CRYPTANIO_API_KEY` — ein `ck_test_…`-Schlüssel mit Schreibzugriff und den Berechtigungen `invoices` und `simulation`.
- `CRYPTANIO_PROJECT_ID` — die Projekt-ID.
- `CRYPTANIO_ORDER_REF` — eine eindeutige Bestellnummer wie `mug-42`. Erlaubt sind 1–80 Zeichen aus Buchstaben (A–Z, a–z), Ziffern, Unterstrichen und Bindestrichen.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox
```

Das Skript prüft, ob `sandbox_v1` verfügbar ist, erstellt die Rechnung und simuliert bei ausstehender Zahlung die Bestätigung. Danach fragt es den Status erneut über die API ab. Prüfen Sie die Rechnung in Ihrem Konto. Verwenden Sie für jede neue Bestellung eine neue Nummer.

## Einen privaten Chat freischalten

Dieser Befehl verbindet sich mit Telegram und verschickt echte Antworten. Verwenden Sie einen eigenen Testbot ohne aktiven Telegram-Webhook. Kein anderer Prozess darf seine Nachrichten abrufen. Hinterlegen Sie das Bot-Token in `TELEGRAM_BOT_TOKEN` und Ihre eigene numerische Benutzer-ID in `TELEGRAM_USER_ID`. Halten Sie Token und API-Schlüssel aus Chats und Protokollen heraus.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox --telegram
```

Senden Sie `/start`, dann `/invoice`, `/simulate` und `/status`. Der Bot ruft Nachrichten über [getUpdates](https://core.telegram.org/bots/api#getupdates) ab und prüft Absender und privaten Chat. Er ignoriert weitergeleitete Nachrichten, Gruppen und Befehle, die vor dem Start eingingen. Strg+C beendet den Prozess.

## Wenn die Antwort verloren geht

Starten Sie den Bot mit demselben Projekt, derselben Bestellnummer und demselben zugelassenen Benutzer neu. Mit `/invoice` rufen Sie die Rechnung erneut ab. Für Erstellung und Simulation berechnet der Bot jeweils einen eigenen, bei Wiederholung identischen Schlüssel. Eine andere Bestellnummer kann eine weitere Rechnung erzeugen. Prüfen Sie bei einem Abbruch Berechtigungen, Limits und andere Verbindungen zu Telegram. Bei `review` ist eine manuelle Prüfung nötig. Das Beispiel verarbeitet eine Bestellung und lehnt Live-Schlüssel ab.

[Cryptanio Wiki · Kryptozahlungen in einem Telegram-Bot annehmen](https://cryptanio.com/de/wiki/kryptozahlungen-im-telegram-bot-annehmen/)
