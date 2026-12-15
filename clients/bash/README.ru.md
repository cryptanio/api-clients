# Cryptanio · Bash

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Русский** · [한국어](README.ko.md) · [日本語](README.ja.md)

[Главная](../../README.ru.md) · [Быстрый старт](../../docs/ru/quick-start.md) · [Справочник API](../../docs/ru/api.md) · [Примеры](../../examples/README.ru.md)

**Требования**  Bash 3.2+, curl 8.4+, jq 1.6+

## Быстрый старт

Вызовите `GET /v1/health` без ключа. Запрос покажет состояние API и доступные функции, ничего не создавая.

## Запуск из корня репозитория

```sh
bash clients/bash/cryptanio.sh getHealth
```

## Подключение к приложению

Передайте скрипту имя метода и параметры JSON. Для чтения тела из стандартного ввода используйте `-`. Храните ключ в окружении сервера.

[`cryptanio.sh`](cryptanio.sh)

## Как получить последние события

Задайте на сервере `CRYPTANIO_API_KEY` и `CRYPTANIO_PROJECT_ID`. Ключу нужен доступ на чтение `events` выбранного проекта. Пример запрашивает до 25 событий.

```bash
jq -nc --arg project "${CRYPTANIO_PROJECT_ID:?}" \
  '{project: $project, limit: 25}' | bash clients/bash/cryptanio.sh listEvents -
```

[Авторизация](../../docs/ru/authentication.md) · [Sandbox](../../docs/ru/sandbox.md) · [Ошибки и безопасные повторы](../../docs/ru/errors.md) · [Сети и ограничения](../../docs/ru/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Справочник API · v1

| Bash | HTTP |
| --- | --- |
| `createWatch` | [POST /v1/watches](https://cryptanio.com/ru/docs/reference/create-watch/) |
| `listWatches` | [GET /v1/watches](https://cryptanio.com/ru/docs/reference/list-watches/) |
| `getWatch` | [GET /v1/watches/{id}](https://cryptanio.com/ru/docs/reference/get-watch/) |
| `deleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/ru/docs/reference/delete-watch/) |
| `listEvents` | [GET /v1/events](https://cryptanio.com/ru/docs/reference/list-events/) |
| `listPayments` | [GET /v1/payments](https://cryptanio.com/ru/docs/reference/list-payments/) |
| `createInvoice` | [POST /v1/invoices](https://cryptanio.com/ru/docs/reference/create-invoice/) |
| `listInvoices` | [GET /v1/invoices](https://cryptanio.com/ru/docs/reference/list-invoices/) |
| `getInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/ru/docs/reference/get-invoice/) |
| `cancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ru/docs/reference/cancel-invoice/) |
| `createEndpoint` | [POST /v1/endpoints](https://cryptanio.com/ru/docs/reference/create-endpoint/) |
| `listEndpoints` | [GET /v1/endpoints](https://cryptanio.com/ru/docs/reference/list-endpoints/) |
| `deleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/ru/docs/reference/delete-endpoint/) |
| `streamEvents` | [GET /v1/stream](https://cryptanio.com/ru/docs/reference/stream-events/) |
| `getHealth` | [GET /v1/health](https://cryptanio.com/ru/docs/reference/get-health/) |
| `listChains` | [GET /v1/chains](https://cryptanio.com/ru/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/ru/docs/reference/simulate/) |

## Локальные тесты

Тесты используют локальный HTTP-сервер и вымышленные данные. Аккаунт Cryptanio и ключ API не нужны.

```sh
bash tests/run.sh bash
```

[Участие в разработке](../../CONTRIBUTING.ru.md)
