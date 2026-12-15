# Справочник API · v1

[English](../api.md) · [简体中文](../zh-CN/api.md) · [Español](../es/api.md) · [Português](../pt/api.md) · [Deutsch](../de/api.md) · [Français](../fr/api.md) · **Русский** · [한국어](../ko/api.md) · [日本語](../ja/api.md)

[Главная](../../README.ru.md) · [Быстрый старт](quick-start.md) · [Примеры](../../examples/README.ru.md)

[Авторизация](authentication.md) · [Sandbox](sandbox.md) · [Ошибки и безопасные повторы](errors.md) · [Сети и ограничения](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

| HTTP | Node.js · TypeScript · PHP · Java · Bash | Python · Rust | Go | C# |
| --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/ru/docs/reference/create-watch/) | `createWatch` | `create_watch` | `CreateWatch` | `CreateWatchAsync` |
| [GET /v1/watches](https://cryptanio.com/ru/docs/reference/list-watches/) | `listWatches` | `list_watches` | `ListWatches` | `ListWatchesAsync` |
| [GET /v1/watches/{id}](https://cryptanio.com/ru/docs/reference/get-watch/) | `getWatch` | `get_watch` | `GetWatch` | `GetWatchAsync` |
| [DELETE /v1/watches/{id}](https://cryptanio.com/ru/docs/reference/delete-watch/) | `deleteWatch` | `delete_watch` | `DeleteWatch` | `DeleteWatchAsync` |
| [GET /v1/events](https://cryptanio.com/ru/docs/reference/list-events/) | `listEvents` | `list_events` | `ListEvents` | `ListEventsAsync` |
| [GET /v1/payments](https://cryptanio.com/ru/docs/reference/list-payments/) | `listPayments` | `list_payments` | `ListPayments` | `ListPaymentsAsync` |
| [POST /v1/invoices](https://cryptanio.com/ru/docs/reference/create-invoice/) | `createInvoice` | `create_invoice` | `CreateInvoice` | `CreateInvoiceAsync` |
| [GET /v1/invoices](https://cryptanio.com/ru/docs/reference/list-invoices/) | `listInvoices` | `list_invoices` | `ListInvoices` | `ListInvoicesAsync` |
| [GET /v1/invoices/{id}](https://cryptanio.com/ru/docs/reference/get-invoice/) | `getInvoice` | `get_invoice` | `GetInvoice` | `GetInvoiceAsync` |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ru/docs/reference/cancel-invoice/) | `cancelInvoice` | `cancel_invoice` | `CancelInvoice` | `CancelInvoiceAsync` |
| [POST /v1/endpoints](https://cryptanio.com/ru/docs/reference/create-endpoint/) | `createEndpoint` | `create_endpoint` | `CreateEndpoint` | `CreateEndpointAsync` |
| [GET /v1/endpoints](https://cryptanio.com/ru/docs/reference/list-endpoints/) | `listEndpoints` | `list_endpoints` | `ListEndpoints` | `ListEndpointsAsync` |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/ru/docs/reference/delete-endpoint/) | `deleteEndpoint` | `delete_endpoint` | `DeleteEndpoint` | `DeleteEndpointAsync` |
| [GET /v1/stream](https://cryptanio.com/ru/docs/reference/stream-events/) | `streamEvents` | `stream_events` | `StreamEvents` | `StreamEventsAsync` |
| [GET /v1/health](https://cryptanio.com/ru/docs/reference/get-health/) | `getHealth` | `get_health` | `GetHealth` | `GetHealthAsync` |
| [GET /v1/chains](https://cryptanio.com/ru/docs/reference/list-chains/) | `listChains` | `list_chains` | `ListChains` | `ListChainsAsync` |
| [POST /v1/simulate](https://cryptanio.com/ru/docs/reference/simulate/) | `simulate` | `simulate` | `Simulate` | `SimulateAsync` |

## Наблюдение за адресами

Для каждого наблюдения укажите один проект услуги «Мониторинг». Один и тот же адрес можно отслеживать в нескольких проектах. Для каждого задайте свои правила по активам и направлению переводов. Списки из адресной книги и источники адресов подключаются в кабинете. Управлять ими через REST API нельзя.

API возвращает адреса в порядке убывания идентификатора. По умолчанию в ответе до 50 записей. Параметр `limit` позволяет запросить до 200. Чтобы получить следующую страницу, передайте значение `next_before` как `before` и сохраните остальные фильтры и проект. Храните идентификаторы в виде строк.

Если удалить наблюдение, адрес исчезнет из списка активных адресов этого проекта. В других проектах и адресной книге он останется.

## События и история

Запрос `/v1/events` возвращает события всех услуг, к которым у ключа есть доступ. Запрос `/v1/payments` ограничен услугой «Приём платежей». Можно выбрать проект, адрес, сеть, тип события, идентификатор наблюдения `watch_id` или транзакции `tx_id`. Для следующей страницы передайте `next_before` в параметре `before`. Это идентификатор записи. Фильтров по датам `from` и `to` нет.

История событий доступна за последние 30 дней. По ней нельзя восстановить все отправленные уведомления. Например, в ответах нет содержимого `notice` и `contract`, а тестовый вебхук `webhook.test` может не попасть в историю. Формат `Event` в REST API отличается от формата вебхука. При чтении ответа учитывайте, что в `v1` могут появиться дополнительные поля.

## Состояния платежа и инвойса

Сначала проверьте, что произошло с переводом в блокчейне.

- `payment.pending` — перевод обнаружен, но подтверждений пока недостаточно.
- `payment.confirmed` — платёж набрал нужное для сети и проекта число подтверждений.
- `payment.rolled_back` — платёж отменён из-за отката транзакции.

Перед выдачей товара проверьте и статус инвойса. Например, даже подтверждённый перевод может покрыть лишь часть суммы заказа. Не выдавайте товар по неподтверждённому платежу, исходящему переводу `debit` или тестовому событию.

| Статус инвойса | Значение |
| --- | --- |
| pending | Ожидается оплата |
| seen | Платёж обнаружен, ожидается подтверждение |
| partial | Получена часть суммы. Дальнейшие действия зависят от правил частичной оплаты в проекте |
| paid | Оплата принята |
| underpaid | Получено меньше требуемой суммы. Нужно решение продавца |
| overpaid | Получено больше требуемой суммы. Правила проекта могут требовать решения продавца |
| late | Оплата поступила после окончания срока. Нужно решение продавца |
| expired | Срок оплаты истёк |
| canceled | Инвойс отменён. Запись о нём сохранена |

Для статусов `underpaid`, `overpaid` и `late` проверьте поле `needs_decision`. Если требуется решение, примите его в кабинете.

При реорганизации блокчейна транзакция может исчезнуть из блока, а затем попасть в другой блок. Даже после `payment.confirmed` состояние платежа может измениться. Учитывайте новые события и номер версии `payment.revision`.

## Поток SSE

Поток SSE позволяет показывать события по мере поступления. Подключайтесь к нему с сервера и передавайте ключ в заголовке `Authorization: Bearer <API_KEY>`. Стандартный браузерный `EventSource` не поддерживает этот заголовок. Не добавляйте ключ в код страницы или параметры URL.

Сообщения `event: payment` содержат данные в формате `StreamEvent`. Он отличается от `Event` в REST API и от вебхука `v1`. Строки с двоеточием в начале — комментарии. Примерно раз в 20 секунд сервер отправляет такой комментарий, чтобы поддержать соединение. Строка `retry: 5000` рекомендует подождать 5 секунд перед повторным подключением.

SSE не гарантирует доставку и не воспроизводит пропущенные сообщения. После разрыва соединения запросите историю событий через `GET /v1/events`.

[События вебхуков](webhooks.md)

## Версии API

Справочник описывает контракт `v1` для выпуска `1.1.3 27`. Документация обновлена 17 ноября 2026 года. Чтобы узнать, какая версия сейчас работает на сервере и какие функции доступны, вызовите `GET /v1/health`.

| Публичный API | Контракт |
| --- | --- |
| `https://api.cryptanio.com` | `/v1` |

Указывайте `/v1` в адресе каждого запроса. Без номера версии сервер выбирает последний стабильный контракт. Для неизвестной версии `/vN` сервер вернёт `404`. Заголовок `X-API-Version` показывает версию контракта, а `X-Server-Version` и поле `health.version` — выпуск продукта.

[Скачать OpenAPI 3.1](https://cryptanio.com/openapi.json)
