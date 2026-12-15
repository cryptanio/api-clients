# Eine Spendenseite mit Cryptanio Pay erstellen

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Alle Anleitungen](../README.de.md) · [page.mjs](page.mjs) · [page.test.mjs](page.test.mjs) · [template.html](template.html)

Eine offene Druckwerkstatt sammelt Geld für Papier und Farbe. Passen Sie die statische Seite an Ihr Projekt an und erklären Sie, wofür die Spenden verwendet werden.

## Lokal ausführen

Führen Sie die Befehle im Stammverzeichnis des Repositorys aus. Node.js 24 LTS benötigt keine weiteren Pakete. Die Demos verwenden lokale Daten und laufen ohne API-Schlüssel.

```sh
node guides/crypto-donations/page.mjs > preview.html
node --test guides/crypto-donations/page.test.mjs
```

Öffnen Sie `preview.html` lokal. Die Schaltfläche blendet eine Erklärung ein, ohne Pay zu öffnen. Ändern Sie Titel, Überschrift, Text und `lang` in `template.html`. Lassen Sie `<!-- action -->` unverändert. Passen Sie die Beschriftungen der Schaltflächen in `page.mjs` an und erzeugen Sie die Datei erneut.

## Eine echte Spendenseite öffnen

Pay ist in der Sandbox nicht verfügbar. Kopieren Sie den öffentlichen Spendenlink aus Ihrem Konto in `CRYPTANIO_DONATION_URL`. Verwenden Sie genau `https://pay.cryptanio.com/d/<slug>` ohne abschließenden Schrägstrich, Parameter oder Fragment. Verwenden Sie weder einen API-Schlüssel noch einen privaten Rechnungslink.

```sh
node guides/crypto-donations/page.mjs --link > donate.html
```

Öffnen Sie `donate.html` lokal. Die Schaltfläche führt jetzt zur öffentlichen Pay-Seite. Vergleichen Sie die Adresse, den Empfänger und die Zahlungsarten mit Ihren Kontoeinstellungen. Überweisen Sie zur Prüfung kein Geld. Der Befehl erstellt nur eine lokale Datei und veröffentlicht die Seite nicht.

[Cryptanio Wiki · So nehmen Sie Kryptospenden direkt in Ihrer eigenen Wallet an](https://cryptanio.com/de/wiki/kryptospenden-direkt-an-die-eigene-wallet/)
