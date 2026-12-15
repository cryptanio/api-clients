# Cryptanio · C#

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Русский** · [한국어](README.ko.md) · [日本語](README.ja.md)

[Главная](../../README.ru.md) · [Быстрый старт](../../docs/ru/quick-start.md) · [Справочник API](../../docs/ru/api.md) · [Примеры](../../examples/README.ru.md)

**Требования**  .NET 10

## Быстрый старт

Вызовите `GET /v1/health` без ключа. Запрос покажет состояние API и доступные функции, ничего не создавая.

## Запуск из корня репозитория

```sh
dotnet run --project clients/csharp/Health.csproj
```

[Health.cs](Health.cs)

## Подключение к приложению

Добавьте файл в проект .NET. Дожидайтесь ответа через await, для чтения потока используйте `await foreach`.

[`CryptanioClient.cs`](CryptanioClient.cs) · [`Health.csproj`](Health.csproj)

## Как получить последние события

Задайте на сервере `CRYPTANIO_API_KEY` и `CRYPTANIO_PROJECT_ID`. Ключу нужен доступ на чтение `events` выбранного проекта. Пример запрашивает до 25 событий.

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

[Авторизация](../../docs/ru/authentication.md) · [Sandbox](../../docs/ru/sandbox.md) · [Ошибки и безопасные повторы](../../docs/ru/errors.md) · [Сети и ограничения](../../docs/ru/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Справочник API · v1

| C# | HTTP |
| --- | --- |
| `CreateWatchAsync` | [POST /v1/watches](https://cryptanio.com/ru/docs/reference/create-watch/) |
| `ListWatchesAsync` | [GET /v1/watches](https://cryptanio.com/ru/docs/reference/list-watches/) |
| `GetWatchAsync` | [GET /v1/watches/{id}](https://cryptanio.com/ru/docs/reference/get-watch/) |
| `DeleteWatchAsync` | [DELETE /v1/watches/{id}](https://cryptanio.com/ru/docs/reference/delete-watch/) |
| `ListEventsAsync` | [GET /v1/events](https://cryptanio.com/ru/docs/reference/list-events/) |
| `ListPaymentsAsync` | [GET /v1/payments](https://cryptanio.com/ru/docs/reference/list-payments/) |
| `CreateInvoiceAsync` | [POST /v1/invoices](https://cryptanio.com/ru/docs/reference/create-invoice/) |
| `ListInvoicesAsync` | [GET /v1/invoices](https://cryptanio.com/ru/docs/reference/list-invoices/) |
| `GetInvoiceAsync` | [GET /v1/invoices/{id}](https://cryptanio.com/ru/docs/reference/get-invoice/) |
| `CancelInvoiceAsync` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ru/docs/reference/cancel-invoice/) |
| `CreateEndpointAsync` | [POST /v1/endpoints](https://cryptanio.com/ru/docs/reference/create-endpoint/) |
| `ListEndpointsAsync` | [GET /v1/endpoints](https://cryptanio.com/ru/docs/reference/list-endpoints/) |
| `DeleteEndpointAsync` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/ru/docs/reference/delete-endpoint/) |
| `StreamEventsAsync` | [GET /v1/stream](https://cryptanio.com/ru/docs/reference/stream-events/) |
| `GetHealthAsync` | [GET /v1/health](https://cryptanio.com/ru/docs/reference/get-health/) |
| `ListChainsAsync` | [GET /v1/chains](https://cryptanio.com/ru/docs/reference/list-chains/) |
| `SimulateAsync` | [POST /v1/simulate](https://cryptanio.com/ru/docs/reference/simulate/) |

## Локальные тесты

Тесты используют локальный HTTP-сервер и вымышленные данные. Аккаунт Cryptanio и ключ API не нужны.

```sh
bash tests/run.sh csharp
```

[Участие в разработке](../../CONTRIBUTING.ru.md)
