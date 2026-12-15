# Cryptanio · Go

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Русский** · [한국어](README.ko.md) · [日本語](README.ja.md)

[Главная](../../README.ru.md) · [Быстрый старт](../../docs/ru/quick-start.md) · [Справочник API](../../docs/ru/api.md) · [Примеры](../../examples/README.ru.md)

**Требования**  Go 1.22+

## Быстрый старт

Вызовите `GET /v1/health` без ключа. Запрос покажет состояние API и доступные функции, ничего не создавая.

## Запуск из корня репозитория

```sh
(cd clients/go && go run ./cmd/health)
```

[cmd/health/main.go](cmd/health/main.go)

## Подключение к приложению

Поместите `cryptanio.go` в подпапку `cryptanio/` своего модуля Go. Замените `example.com/shop` на путь этого модуля.

[`cryptanio.go`](cryptanio.go)

## Как получить последние события

Задайте на сервере `CRYPTANIO_API_KEY` и `CRYPTANIO_PROJECT_ID`. Ключу нужен доступ на чтение `events` выбранного проекта. Пример запрашивает до 25 событий.

```go
package main

import (
    "context"
    "log"
    "os"
    "example.com/shop/cryptanio"
)

func main() {
    key, project := os.Getenv("CRYPTANIO_API_KEY"), os.Getenv("CRYPTANIO_PROJECT_ID")
    if key == "" || project == "" { log.Fatal("Set the API key and project ID") }
    api, err := cryptanio.New(key, "", 0)
    if err != nil { log.Fatal(err) }
    page, err := api.ListEvents(context.Background(), map[string]any{
        "project": project, "limit": 25,
    })
    if err != nil { log.Fatal(err) }
    _ = page
}
```

[Авторизация](../../docs/ru/authentication.md) · [Sandbox](../../docs/ru/sandbox.md) · [Ошибки и безопасные повторы](../../docs/ru/errors.md) · [Сети и ограничения](../../docs/ru/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Справочник API · v1

| Go | HTTP |
| --- | --- |
| `CreateWatch` | [POST /v1/watches](https://cryptanio.com/ru/docs/reference/create-watch/) |
| `ListWatches` | [GET /v1/watches](https://cryptanio.com/ru/docs/reference/list-watches/) |
| `GetWatch` | [GET /v1/watches/{id}](https://cryptanio.com/ru/docs/reference/get-watch/) |
| `DeleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/ru/docs/reference/delete-watch/) |
| `ListEvents` | [GET /v1/events](https://cryptanio.com/ru/docs/reference/list-events/) |
| `ListPayments` | [GET /v1/payments](https://cryptanio.com/ru/docs/reference/list-payments/) |
| `CreateInvoice` | [POST /v1/invoices](https://cryptanio.com/ru/docs/reference/create-invoice/) |
| `ListInvoices` | [GET /v1/invoices](https://cryptanio.com/ru/docs/reference/list-invoices/) |
| `GetInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/ru/docs/reference/get-invoice/) |
| `CancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ru/docs/reference/cancel-invoice/) |
| `CreateEndpoint` | [POST /v1/endpoints](https://cryptanio.com/ru/docs/reference/create-endpoint/) |
| `ListEndpoints` | [GET /v1/endpoints](https://cryptanio.com/ru/docs/reference/list-endpoints/) |
| `DeleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/ru/docs/reference/delete-endpoint/) |
| `StreamEvents` | [GET /v1/stream](https://cryptanio.com/ru/docs/reference/stream-events/) |
| `GetHealth` | [GET /v1/health](https://cryptanio.com/ru/docs/reference/get-health/) |
| `ListChains` | [GET /v1/chains](https://cryptanio.com/ru/docs/reference/list-chains/) |
| `Simulate` | [POST /v1/simulate](https://cryptanio.com/ru/docs/reference/simulate/) |

## Локальные тесты

Тесты используют локальный HTTP-сервер и вымышленные данные. Аккаунт Cryptanio и ключ API не нужны.

```sh
bash tests/run.sh go
```

[Участие в разработке](../../CONTRIBUTING.ru.md)
