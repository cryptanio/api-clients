# Netzwerke und Limits

[English](../limits.md) · [简体中文](../zh-CN/limits.md) · [Español](../es/limits.md) · [Português](../pt/limits.md) · **Deutsch** · [Français](../fr/limits.md) · [Русский](../ru/limits.md) · [한국어](../ko/limits.md) · [日本語](../ja/limits.md)

[Startseite](../../README.de.md) · [Schnellstart](quick-start.md) · [API-Referenz](api.md) · [Beispiele](../../examples/README.de.md)

chains auf gewähltem API-Host für Netzwerk-, Asset-, Funktions- und Bestätigungskatalog nutzen. Eintrag im allgemeinen Katalog garantiert weder Aktivierung in dieser Umgebung noch alle Aktionen. Dienstquoten und Budget in Account prüfen; Preise stehen unter Preise.

Das authentifizierte REST-Kontingent beträgt 10 Anfragen/s ohne bezahlten Dienst, 50 mit bezahltem Dienst; Burst 20/100. Live-Schlüssel teilen es. Sandbox hat ein eigenes Kontingent von 2 Anfragen/s mit Burst 4. Überschreitung ergibt 429 mit Retry-After. Dienstkontingente und API-Limits sind getrennt.

[Dienstpreise und Quoten](https://cryptanio.com/de/pricing/)

[GET /v1/health API-Zustand abrufen](https://cryptanio.com/de/docs/reference/get-health/) [GET /v1/chains Netzwerke auflisten](https://cryptanio.com/de/docs/reference/list-chains/)

[Sandbox](sandbox.md)

[Fehler und sichere Wiederholungen](errors.md)
