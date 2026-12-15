# Fehler und sichere Wiederholungen

[English](../errors.md) · [简体中文](../zh-CN/errors.md) · [Español](../es/errors.md) · [Português](../pt/errors.md) · **Deutsch** · [Français](../fr/errors.md) · [Русский](../ru/errors.md) · [한국어](../ko/errors.md) · [日本語](../ja/errors.md)

[Startseite](../../README.de.md) · [Schnellstart](quick-start.md) · [API-Referenz](api.md) · [Beispiele](../../examples/README.de.md)

```json
{"error":{"code":"forbidden","message":"this API key is read-only"}}
```

HTTP-Status und error.code für Logik nutzen, message für Diagnose. Erfolgreiche Listen enthalten data; einzelne Objekte werden direkt geliefert. Health nutzt eigenes status/version-Schema, auch bei 503. Nicht auf exakten Nachrichtentext verlassen.

| HTTP | Aktion |
| --- | --- |
| 400 | JSON, Formate und Parameter korrigieren; nicht unverändert wiederholen |
| 401 | Schlüssel, Ablauf, Pause und Widerruf prüfen |
| 403 | Scopes, Lesen/Schreiben, Projekt, Dienst, IP und Kontoverifizierung prüfen |
| 404 | ID, Schlüsselmodus und Zugriff prüfen; Einschränkungen können die Ressource verbergen |
| 402 | Limit für Monitoring-Überwachungen; Tarif prüfen |
| 409 | Konflikt, inaktiver Dienst, belegter Pool oder Limit; code prüfen |
| 429 | Retry-After beachten; gemeinsame Anfragerate des Kontos reduzieren |
| 500 / 503 | Mit begrenztem Backoff wiederholen; Rechnungserstellung nur mit ursprünglichem Idempotency-Key |

Verwenden Sie für die Rechnungserstellung und Simulation denselben Inhalt und denselben `Idempotency-Key`. Prüfen Sie bei anderen Schreibvorgängen zuerst den Zustand.

[Netzwerke und Limits](limits.md)
