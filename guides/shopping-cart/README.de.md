# Vom Warenkorb zur USDT-Rechnung

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Alle Anleitungen](../README.de.md) · [shop.mjs](shop.mjs) · [shop.test.mjs](shop.test.mjs) · [Node.js SDK](../../clients/node/README.de.md) · [Sandbox](../../docs/de/sandbox.md)

Im Warenkorb liegen zwei Drucke zu je 12,95 USDT und eine Karte für 2,05 USDT. Der Server liest nur Artikelnummern und Mengen, weist doppelte Positionen zurück und rechnet mit den Preisen aus seinem Katalog in Hundertstel USDT.

## Lokal ausführen

Führen Sie die Befehle im Stammverzeichnis des Repositorys aus. Node.js 24 LTS benötigt keine weiteren Pakete. Die Demos verwenden lokale Daten und laufen ohne API-Schlüssel.

```sh
node guides/shopping-cart/shop.mjs
node --test guides/shopping-cart/shop.test.mjs
```

Beide Zeilen zeigen die Bestellsumme `27.95`. Zeigen Sie dem Käufer den Wert `toSend`, hier `27.950001`. Cryptanio kann den Zahlbetrag zur Unterscheidung von Rechnungen anpassen. Vergleichen Sie `asked` mit dem Preis und `paid` mit `amount_raw`. Nur die zweite Zeile erlaubt die Freigabe. Die Demo verschickt nichts.

## In der Sandbox testen

Speichern Sie den Warenkorb und einen eindeutigen `CRYPTANIO_IDEMPOTENCY_KEY` aus 16 bis 80 ASCII-Buchstaben, Ziffern, Binde- oder Unterstrichen. Setzen Sie `CRYPTANIO_PROJECT_ID` und `CRYPTANIO_API_KEY` mit einem `ck_test_`-Schlüssel, der `invoices` erstellen und lesen darf. Aktivieren Sie USDT auf Ethereum im Testprojekt.

```sh
node guides/shopping-cart/shop.mjs --sandbox
```

Der Befehl erstellt eine Testrechnung und liest ihren aktuellen Status. Simulieren Sie die Zahlung im Konto. Wiederholen Sie die unveränderte Anfrage nach einer Zeitüberschreitung mit demselben Schlüssel. Speichern Sie die Rechnungs-ID für spätere Abfragen. Ein geänderter Warenkorb erfordert eine neue Bestellung und einen neuen Schlüssel. Abweichungen oder `needs_decision` sperren die automatische Freigabe.

**Lassen Sie Zugangsdaten auf dem Server. Überweisen Sie nie Geld an eine Testadresse. Benachrichtigungen aus der Sandbox können echte Empfänger erreichen.**

[Cryptanio Wiki · So akzeptieren Sie Zahlungen in Kryptowährungen auf Ihrer Website](https://cryptanio.com/de/wiki/kryptowaehrungen-auf-der-eigenen-website-akzeptieren/)
