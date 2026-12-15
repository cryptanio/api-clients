# Authentifizierung

[English](../authentication.md) · [简体中文](../zh-CN/authentication.md) · [Español](../es/authentication.md) · [Português](../pt/authentication.md) · **Deutsch** · [Français](../fr/authentication.md) · [Русский](../ru/authentication.md) · [한국어](../ko/authentication.md) · [日本語](../ja/authentication.md)

[Startseite](../../README.de.md) · [Schnellstart](quick-start.md) · [API-Referenz](api.md) · [Beispiele](../../examples/README.de.md)

Senden Sie `Authorization: Bearer <API_KEY>` von Ihrem Server. Erstellen Sie unter [Account → API keys](https://account.cryptanio.com/api-keys) einen Live- oder Sandbox-Schlüssel, begrenzt auf benötigte Projekte und Aktionen. Nutzen Sie Sandbox für Integrationstests.

Ein Schlüssel kann Lesezugriff, ausgewählte Aktionen, ein Projekt oder einen Dienst und bestimmte IP/CIDR-Bereiche erlauben. Ablauf, Pause und Widerruf beeinflussen ebenfalls den Zugriff. Zur Rotation einen Ersatzschlüssel mit passenden Beschränkungen erstellen, die Integration umstellen und den alten Schlüssel widerrufen. Schlüssel niemals in Browsercode, mobilen Apps oder URLs einbetten.

| Geltungsbereich | Zweck |
| --- | --- |
| `watches` | Monitoring |
| `events` | Ereignisse und Zahlungen |
| `invoices` | Payments-Rechnungen |
| `webhooks` | Webhook-Endpunkte |
| `stream` | SSE |
| `simulation` | Sandbox-Zahlung simulieren |

Beschränkungen gelten gemeinsam, nicht alternativ. `401` bedeutet Schlüssel nicht akzeptiert; `403` kann fehlende Rechte oder unzulässige IP bedeuten. Unzugängliche Ressourcen können `404` liefern. Siehe [Fehler und Wiederholungen](https://cryptanio.com/de/docs.html#errors).

Entfernen Sie Schlüssel, Webhook-Geheimnisse, Käuferlinks, Konto- und Transaktionsdaten aus Berichten, Protokollen und Screenshots. Widerrufen Sie offengelegte Schlüssel sofort.

[Sicherheit](../../SECURITY.de.md)
