# Cryptanio · C#

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Home](../../README.md) · [Quick start](../../docs/quick-start.md) · [API reference](../../docs/api.md) · [Examples](../../examples/README.md)

**Requirements**  .NET 10

## Quick start

Call `GET /v1/health` without a key. It reads the current API status and capabilities without creating any data.

## Run from the repository root

```sh
dotnet run --project clients/csharp/Health.csproj
```

[Health.cs](Health.cs)

## Add to your application

Add the source to your .NET project. Await API calls and consume the stream using `await foreach`.

[`CryptanioClient.cs`](CryptanioClient.cs) · [`Health.csproj`](Health.csproj)

## Read the latest events

Set `CRYPTANIO_API_KEY` and `CRYPTANIO_PROJECT_ID` on your server. Use a key with `events` read access for this project. The sample requests up to 25 events.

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

[Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md) · [Errors and safe retries](../../docs/errors.md) · [Networks and limits](../../docs/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API reference · v1

| C# | HTTP |
| --- | --- |
| `CreateWatchAsync` | [POST /v1/watches](https://cryptanio.com/docs/reference/create-watch/) |
| `ListWatchesAsync` | [GET /v1/watches](https://cryptanio.com/docs/reference/list-watches/) |
| `GetWatchAsync` | [GET /v1/watches/{id}](https://cryptanio.com/docs/reference/get-watch/) |
| `DeleteWatchAsync` | [DELETE /v1/watches/{id}](https://cryptanio.com/docs/reference/delete-watch/) |
| `ListEventsAsync` | [GET /v1/events](https://cryptanio.com/docs/reference/list-events/) |
| `ListPaymentsAsync` | [GET /v1/payments](https://cryptanio.com/docs/reference/list-payments/) |
| `CreateInvoiceAsync` | [POST /v1/invoices](https://cryptanio.com/docs/reference/create-invoice/) |
| `ListInvoicesAsync` | [GET /v1/invoices](https://cryptanio.com/docs/reference/list-invoices/) |
| `GetInvoiceAsync` | [GET /v1/invoices/{id}](https://cryptanio.com/docs/reference/get-invoice/) |
| `CancelInvoiceAsync` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/docs/reference/cancel-invoice/) |
| `CreateEndpointAsync` | [POST /v1/endpoints](https://cryptanio.com/docs/reference/create-endpoint/) |
| `ListEndpointsAsync` | [GET /v1/endpoints](https://cryptanio.com/docs/reference/list-endpoints/) |
| `DeleteEndpointAsync` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/docs/reference/delete-endpoint/) |
| `StreamEventsAsync` | [GET /v1/stream](https://cryptanio.com/docs/reference/stream-events/) |
| `GetHealthAsync` | [GET /v1/health](https://cryptanio.com/docs/reference/get-health/) |
| `ListChainsAsync` | [GET /v1/chains](https://cryptanio.com/docs/reference/list-chains/) |
| `SimulateAsync` | [POST /v1/simulate](https://cryptanio.com/docs/reference/simulate/) |

## Local tests

These tests use a local HTTP server and synthetic data. No Cryptanio account or API key is needed.

```sh
bash tests/run.sh csharp
```

[Contributing](../../CONTRIBUTING.md)
