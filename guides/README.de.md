# Integrationsanleitungen

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Startseite](../README.de.md) · [Schnellstart](../docs/de/quick-start.md) · [Beispiele](../examples/README.de.md) · [Sandbox](../docs/de/sandbox.md)

Beginnen Sie mit der lokalen Demo der jeweiligen Anleitung. Führen Sie die Befehle im Stammverzeichnis des Repositorys aus. Node.js 24 LTS benötigt keine weiteren Pakete. Die Demos verwenden lokale Daten und laufen ohne API-Schlüssel.

| Anleitung | Werkzeuge |
| --- | --- |
| [ETH-Zahlungen mit Python und Flask annehmen](python-crypto-payments/README.de.md) | Python 3.10+ · Flask 3.1.3 |
| [USDT auf Ethereum mit PHP annehmen](php-usdt-payments/README.de.md) | PHP 8.1+ · cURL · Python 3.10+ |
| [Eine Rechnung mit einem Telegram-Bot testen](telegram-payment-bot/README.de.md) | Node.js 24 |
| [Eine Bestellung per signiertem Webhook nur einmal bestätigen](webhook-order-confirmation/README.de.md) | Node.js 24 · SQLite |
| [Mehrere Wallet-Adressen in einem Projekt überwachen](wallet-monitoring/README.de.md) | Node.js 18+ |
| [Vom Warenkorb zur USDT-Rechnung](shopping-cart/README.de.md) | Node.js 24 |
| [Eine Spendenseite mit Cryptanio Pay erstellen](crypto-donations/README.de.md) | Node.js 24 |
| [Nach Zahlung einer Rechnung 30 Tage Zugang gewähren](subscription-access/README.de.md) | Node.js 24 · SQLite |
| [Zahlungsereignisse in Echtzeit anzeigen](realtime-events/README.de.md) | Node.js 18+ |
| [Zahlungen vor und nach Ablauf einer Rechnung testen](sandbox-payments/README.de.md) | Node.js 18+ |

## Alle zehn Beispiele und ihre Tests ausführen

Bash · Python 3.10+ · PHP 8.1+ · cURL · Node.js 24 LTS · [GitHub Actions](../.github/workflows/check.yml)

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 tests/docs.py
bash tests/guides.sh
```

**Lassen Sie Zugangsdaten auf dem Server. Überweisen Sie nie Geld an eine Testadresse. Benachrichtigungen aus der Sandbox können echte Empfänger erreichen.**
