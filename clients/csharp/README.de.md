# Cryptanio · C#

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Startseite](../../README.de.md) · [Schnellstart](../../docs/de/quick-start.md) · [API-Referenz](../../docs/de/api.md) · [Beispiele](../../examples/README.de.md)

**Voraussetzungen**  .NET 10

## Schnellstart

Rufen Sie `GET /v1/health` ohne Schlüssel auf. Die Abfrage liest den Status und die verfügbaren Funktionen der API, ohne Daten anzulegen.

## Im Stammverzeichnis des Repositorys ausführen

```sh
dotnet run --project clients/csharp/Health.csproj
```

[Health.cs](Health.cs)

## In die Anwendung einbinden

Fügen Sie die Datei zum .NET-Projekt hinzu. Warten Sie mit await auf API-Aufrufe und lesen Sie den Stream mit `await foreach`.

[`CryptanioClient.cs`](CryptanioClient.cs) · [`Health.csproj`](Health.csproj)

## Aktuelle Ereignisse abrufen

Setzen Sie `CRYPTANIO_API_KEY` und `CRYPTANIO_PROJECT_ID` auf dem Server. Der Schlüssel braucht Lesezugriff auf `events` für dieses Projekt. Das Beispiel ruft bis zu 25 Ereignisse ab.

```csharp
using Cryptanio;
using System;
using System.Collections.Generic;

var key = Environment.GetEnvironmentVariable("CRYPTANIO_API_KEY")
    ?? throw new InvalidOperationException("Set CRYPTANIO_API_KEY");
var project = Environment.GetEnvironmentVariable("CRYPTANIO_PROJECT_ID")
    ?? throw new InvalidOperationException("Set CRYPTANIO_PROJECT_ID");
var api = new CryptanioClient(key);
var page = await api.ListEventsAsync(new Dictionary<string, object?> {
    ["project"] = project, ["limit"] = 25
});
```

[Authentifizierung](../../docs/de/authentication.md) · [Sandbox](../../docs/de/sandbox.md) · [Fehler und sichere Wiederholungen](../../docs/de/errors.md) · [Netzwerke und Limits](../../docs/de/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API-Referenz · v1

| C# | HTTP |
| --- | --- |
| `CreateWatchAsync` | [POST /v1/watches](https://cryptanio.com/de/docs/reference/create-watch/) |
| `ListWatchesAsync` | [GET /v1/watches](https://cryptanio.com/de/docs/reference/list-watches/) |
| `GetWatchAsync` | [GET /v1/watches/{id}](https://cryptanio.com/de/docs/reference/get-watch/) |
| `DeleteWatchAsync` | [DELETE /v1/watches/{id}](https://cryptanio.com/de/docs/reference/delete-watch/) |
| `ListEventsAsync` | [GET /v1/events](https://cryptanio.com/de/docs/reference/list-events/) |
| `ListPaymentsAsync` | [GET /v1/payments](https://cryptanio.com/de/docs/reference/list-payments/) |
| `CreateInvoiceAsync` | [POST /v1/invoices](https://cryptanio.com/de/docs/reference/create-invoice/) |
| `ListInvoicesAsync` | [GET /v1/invoices](https://cryptanio.com/de/docs/reference/list-invoices/) |
| `GetInvoiceAsync` | [GET /v1/invoices/{id}](https://cryptanio.com/de/docs/reference/get-invoice/) |
| `CancelInvoiceAsync` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/de/docs/reference/cancel-invoice/) |
| `CreateEndpointAsync` | [POST /v1/endpoints](https://cryptanio.com/de/docs/reference/create-endpoint/) |
| `ListEndpointsAsync` | [GET /v1/endpoints](https://cryptanio.com/de/docs/reference/list-endpoints/) |
| `DeleteEndpointAsync` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/de/docs/reference/delete-endpoint/) |
| `StreamEventsAsync` | [GET /v1/stream](https://cryptanio.com/de/docs/reference/stream-events/) |
| `GetHealthAsync` | [GET /v1/health](https://cryptanio.com/de/docs/reference/get-health/) |
| `ListChainsAsync` | [GET /v1/chains](https://cryptanio.com/de/docs/reference/list-chains/) |
| `SimulateAsync` | [POST /v1/simulate](https://cryptanio.com/de/docs/reference/simulate/) |

## Lokale Tests

Die Tests verwenden einen lokalen HTTP-Server und fiktive Daten. Sie benötigen weder ein Cryptanio-Konto noch einen API-Schlüssel.

```sh
bash tests/run.sh csharp
```

[Mitwirken](../../CONTRIBUTING.de.md)
