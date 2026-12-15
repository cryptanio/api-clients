# Cryptanio · C#

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Inicio](../../README.es.md) · [Inicio rápido](../../docs/es/quick-start.md) · [Referencia de la API](../../docs/es/api.md) · [Ejemplos](../../examples/README.es.md)

**Requisitos**  .NET 10

## Inicio rápido

Llama a `GET /v1/health` sin clave para consultar el estado y las funciones disponibles de la API sin crear datos.

## Ejecutar desde la raíz del repositorio

```sh
dotnet run --project clients/csharp/Health.csproj
```

[Health.cs](Health.cs)

## Integración en tu aplicación

Añade el archivo a tu proyecto .NET. Espera las llamadas con await y lee el flujo con `await foreach`.

[`CryptanioClient.cs`](CryptanioClient.cs) · [`Health.csproj`](Health.csproj)

## Consultar los últimos eventos

Define `CRYPTANIO_API_KEY` y `CRYPTANIO_PROJECT_ID` en tu servidor. La clave debe tener permiso de lectura de `events` en ese proyecto. El ejemplo solicita hasta 25 eventos.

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

[Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md) · [Errores y reintentos seguros](../../docs/es/errors.md) · [Redes y límites](../../docs/es/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Referencia de la API · v1

| C# | HTTP |
| --- | --- |
| `CreateWatchAsync` | [POST /v1/watches](https://cryptanio.com/es/docs/reference/create-watch/) |
| `ListWatchesAsync` | [GET /v1/watches](https://cryptanio.com/es/docs/reference/list-watches/) |
| `GetWatchAsync` | [GET /v1/watches/{id}](https://cryptanio.com/es/docs/reference/get-watch/) |
| `DeleteWatchAsync` | [DELETE /v1/watches/{id}](https://cryptanio.com/es/docs/reference/delete-watch/) |
| `ListEventsAsync` | [GET /v1/events](https://cryptanio.com/es/docs/reference/list-events/) |
| `ListPaymentsAsync` | [GET /v1/payments](https://cryptanio.com/es/docs/reference/list-payments/) |
| `CreateInvoiceAsync` | [POST /v1/invoices](https://cryptanio.com/es/docs/reference/create-invoice/) |
| `ListInvoicesAsync` | [GET /v1/invoices](https://cryptanio.com/es/docs/reference/list-invoices/) |
| `GetInvoiceAsync` | [GET /v1/invoices/{id}](https://cryptanio.com/es/docs/reference/get-invoice/) |
| `CancelInvoiceAsync` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/es/docs/reference/cancel-invoice/) |
| `CreateEndpointAsync` | [POST /v1/endpoints](https://cryptanio.com/es/docs/reference/create-endpoint/) |
| `ListEndpointsAsync` | [GET /v1/endpoints](https://cryptanio.com/es/docs/reference/list-endpoints/) |
| `DeleteEndpointAsync` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/es/docs/reference/delete-endpoint/) |
| `StreamEventsAsync` | [GET /v1/stream](https://cryptanio.com/es/docs/reference/stream-events/) |
| `GetHealthAsync` | [GET /v1/health](https://cryptanio.com/es/docs/reference/get-health/) |
| `ListChainsAsync` | [GET /v1/chains](https://cryptanio.com/es/docs/reference/list-chains/) |
| `SimulateAsync` | [POST /v1/simulate](https://cryptanio.com/es/docs/reference/simulate/) |

## Pruebas locales

Las pruebas usan un servidor HTTP local y datos ficticios. No necesitas una cuenta de Cryptanio ni una clave de API.

```sh
bash tests/run.sh csharp
```

[Cómo contribuir](../../CONTRIBUTING.es.md)
