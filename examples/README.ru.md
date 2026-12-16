# Примеры

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Русский** · [한국어](README.ko.md) · [日本語](README.ja.md)

[Главная](../README.ru.md) · [Руководства по интеграции](../guides/README.ru.md) · [Быстрый старт](../docs/ru/quick-start.md) · [Справочник API](../docs/ru/api.md)

## Как проверить оплату в Sandbox · Node.js 18+

Пример создаёт тестовый инвойс, имитирует поступление платежа, подтверждает его и запрашивает итоговый статус. Реального перевода не будет. Если в Sandbox настроены уведомления, сервис отправит их реальным получателям.

Для этого нужен тестовый ключ с правом записи и разрешениями `invoices` и `simulation`. Выберите сеть, для которой в проекте есть тестовый адрес. Скрипт работает с основной монетой этой сети.

[sandbox.mjs](sandbox.mjs) · [Авторизация](../docs/ru/authentication.md) · [Sandbox](../docs/ru/sandbox.md)

Перед запуском задайте переменные окружения на сервере.

- `CRYPTANIO_API_KEY` — тестовый ключ с префиксом `ck_test_…`.
- `CRYPTANIO_PROJECT_ID` — идентификатор проекта.
- `CRYPTANIO_CHAIN` — код сети, например `ethereum`.
- `CRYPTANIO_AMOUNT` — сумма в основной монете сети, например `0.01`.

Выполняйте команды по очереди из корня репозитория. Цифры ①, ② и ③ обозначают три разных ключа операции. Перед каждым из этих шагов задайте новый `CRYPTANIO_IDEMPOTENCY_KEY` и сохраните его вместе с параметрами запроса. При повторе того же шага используйте прежние параметры и ключ. Стрелка в столбце «Результат» показывает, в какую переменную записать значение из ответа для следующего шага.

| Node.js | Переменные | Результат |
| --- | --- | --- |
| `node examples/sandbox.mjs create` | `CRYPTANIO_IDEMPOTENCY_KEY` ① | `invoice_id` → `CRYPTANIO_INVOICE_ID` |
| `node examples/sandbox.mjs pending` | `CRYPTANIO_INVOICE_ID` + `CRYPTANIO_IDEMPOTENCY_KEY` ② | `transaction_id` → `CRYPTANIO_TRANSACTION_ID` |
| `node examples/sandbox.mjs confirmed` | `CRYPTANIO_INVOICE_ID` + `CRYPTANIO_TRANSACTION_ID` + `CRYPTANIO_IDEMPOTENCY_KEY` ③ | `invoice_status` |
| `node examples/sandbox.mjs status` | `CRYPTANIO_INVOICE_ID` | `invoice_status` |

Поле `replayed` в ответе на симуляцию показывает, вернул ли сервер ранее сохранённый результат. Команда `status` только читает состояние инвойса. Для неё ключ операции не нужен.

## Как отслеживать адрес

Создайте в кабинете проект с активной услугой «Мониторинг» и скопируйте его идентификатор из настроек. Разрешите ключу добавлять адреса (`watches`) и читать события (`events`). При необходимости подтвердите аккаунт.

Фрагменты ниже рассчитаны на запуск из файла в каталоге `examples/`. Функция `watchAddress` добавляет наблюдение за основной монетой сети. Укажите только тот адрес, который действительно хотите отслеживать.

[integration.mjs](integration.mjs)

```js
import { Cryptanio } from '../clients/node/cryptanio.mjs';
import { watchAddress } from './integration.mjs';

const api = new Cryptanio(process.env.CRYPTANIO_API_KEY);
const { CRYPTANIO_PROJECT_ID, CRYPTANIO_CHAIN, CRYPTANIO_ADDRESS } = process.env;
if (!CRYPTANIO_PROJECT_ID || !CRYPTANIO_CHAIN || !CRYPTANIO_ADDRESS) throw new Error('Missing input');
const watch = await watchAddress(api, CRYPTANIO_PROJECT_ID, CRYPTANIO_CHAIN, CRYPTANIO_ADDRESS);
```

## Оплата инвойса в Live

В этом примере покупатель сам выбирает способ оплаты. Укажите стоимость заказа в долларах США строкой, например `12.50`. Передайте покупателю точный `checkout_url` из ответа на создание инвойса. Ссылки из последующих запросов инвойса или списка инвойсов позволяют только просмотреть реквизиты.

Инициализируйте `api` с ключом Live, которому доступны запись, операция `invoices` и проект услуги «Приём платежей». Ключ из примера с мониторингом может не подойти. Объект `order` — запись заказа в вашем приложении.

До отправки сохраните в `order.operationKey` уникальный в пределах аккаунта ключ `Idempotency-Key`. Длина ключа — от 16 до 80 символов. Допустимы латинские буквы, цифры, `-` и `_`. Поле `reference` связывает заказ с инвойсом и не заменяет ключ операции. Если ответ потерян, повторите запрос с тем же ключом и теми же данными. API вернёт прежний инвойс с кодом `201`. При изменении данных с тем же ключом вы получите `409 conflict`.

```js
import { startCheckout, hasPaid } from './integration.mjs';

const { invoiceId, checkoutUrl } = await startCheckout(api, {
  project: order.project, reference: order.reference, usd: '12.50'
}, order.operationKey);
```

Запишите `invoiceId` в `order.invoiceId`, а `checkoutUrl` передайте только плательщику. Возврат покупателя со страницы оплаты не подтверждает платёж. Функция `hasPaid` запрашивает инвойс через API и проверяет проект, идентификатор инвойса, номер заказа и статус оплаты. Используйте данные заказа со своего сервера. Выдайте заказ один раз, только если проверка прошла.

```js
const paid = await hasPaid(api, { project: order.project, invoiceId: order.invoiceId, reference: order.reference });
```

Если вы сами показываете реквизиты, дождитесь выбора способа оплаты. Покажите покупателю сеть, актив, адрес, `amount` и срок оплаты из ответа. Если есть `payment_route`, передайте также его `kind` и точное строковое `value`. Указанный реквизит (`destination_tag`, `memo`, `comment` или `reference`) обязателен для зачисления платежа. Поле заказа `reference` не заменяет его.

Для QR-кода используйте `payment_uri` из ответа целиком, если он есть. В Solana Pay `reference` — отдельный ключ транзакции. При замене ссылки обычным адресом или при самостоятельной сборке ссылки этот ключ можно потерять. Если кошелёк не передаёт нужный реквизит, предложите плательщику `checkout_url` или совместимый кошелёк.

## Проверка подписи

До разбора JSON проверьте подпись HMAC-SHA256 по исходным байтам тела запроса, включая пробелы и переносы строк. Для каждого вебхука используйте его собственный секрет. Примеры проверяют подпись из 64 шестнадцатеричных символов и допускают расхождение времени с сервером не более 300 секунд. Даже в этом интервале событие может прийти повторно. Сохраняйте `event_id` в базе и обрабатывайте его только один раз.

[События вебхуков](../docs/ru/webhooks.md) · [Node.js](webhooks/webhook-node.mjs) · [Go](webhooks/webhook-go.go)

## Поток SSE

Функция `readStream` передаёт обработчику `consume` байты из потока событий. Один фрагмент может содержать часть сообщения или несколько сообщений. Используйте обработчик формата SSE и верните `false` из `consume`, чтобы закрыть поток.

[readStream](integration.mjs)

Подключайтесь с сервера приложения и передавайте ключ в заголовке `Authorization: Bearer <API_KEY>`. Стандартный браузерный `EventSource` не поддерживает этот заголовок. Не помещайте ключ в код страницы или URL.

Данные `event: payment` имеют формат `StreamEvent`. Он отличается от форматов вебхука и `Event` в REST API. Примерно раз в 20 секунд сервер отправляет служебный комментарий, начинающийся с двоеточия. Строка `retry: 5000` рекомендует подождать 5 секунд перед повторным подключением.

Поток подходит для отображения событий по мере поступления. После разрыва пропущенные сообщения не воспроизводятся. Запросите доступную историю через `GET /v1/events`.

## Локальные тесты

Тесты используют локальный HTTP-сервер и вымышленные данные. Аккаунт Cryptanio и ключ API не нужны.

```sh
bash tests/run.sh examples
```

## HTTP · REST v1

Примеры читают ключ API из переменной окружения. Перед запуском проверьте, какой режим выбирает ключ. Операции записи в Live могут расходовать лимиты услуги.

| HTTP | curl | JS | PHP | Go | Rust | Python |
| --- | --- | --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/ru/docs/reference/create-watch/) | [curl](https://cryptanio.com/files/examples/api/create-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-watch.php) | [Go](https://cryptanio.com/files/examples/api/create-watch.go) | [Rust](https://cryptanio.com/files/examples/api/create-watch.rs) | [Python](https://cryptanio.com/files/examples/api/create-watch.py) |
| [GET /v1/watches](https://cryptanio.com/ru/docs/reference/list-watches/) | [curl](https://cryptanio.com/files/examples/api/list-watches.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-watches.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-watches.php) | [Go](https://cryptanio.com/files/examples/api/list-watches.go) | [Rust](https://cryptanio.com/files/examples/api/list-watches.rs) | [Python](https://cryptanio.com/files/examples/api/list-watches.py) |
| [GET /v1/watches/{id}](https://cryptanio.com/ru/docs/reference/get-watch/) | [curl](https://cryptanio.com/files/examples/api/get-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-watch.php) | [Go](https://cryptanio.com/files/examples/api/get-watch.go) | [Rust](https://cryptanio.com/files/examples/api/get-watch.rs) | [Python](https://cryptanio.com/files/examples/api/get-watch.py) |
| [DELETE /v1/watches/{id}](https://cryptanio.com/ru/docs/reference/delete-watch/) | [curl](https://cryptanio.com/files/examples/api/delete-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/delete-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/delete-watch.php) | [Go](https://cryptanio.com/files/examples/api/delete-watch.go) | [Rust](https://cryptanio.com/files/examples/api/delete-watch.rs) | [Python](https://cryptanio.com/files/examples/api/delete-watch.py) |
| [GET /v1/events](https://cryptanio.com/ru/docs/reference/list-events/) | [curl](https://cryptanio.com/files/examples/api/list-events.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-events.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-events.php) | [Go](https://cryptanio.com/files/examples/api/list-events.go) | [Rust](https://cryptanio.com/files/examples/api/list-events.rs) | [Python](https://cryptanio.com/files/examples/api/list-events.py) |
| [GET /v1/payments](https://cryptanio.com/ru/docs/reference/list-payments/) | [curl](https://cryptanio.com/files/examples/api/list-payments.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-payments.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-payments.php) | [Go](https://cryptanio.com/files/examples/api/list-payments.go) | [Rust](https://cryptanio.com/files/examples/api/list-payments.rs) | [Python](https://cryptanio.com/files/examples/api/list-payments.py) |
| [POST /v1/invoices](https://cryptanio.com/ru/docs/reference/create-invoice/) | [curl](https://cryptanio.com/files/examples/api/create-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-invoice.php) | [Go](https://cryptanio.com/files/examples/api/create-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/create-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/create-invoice.py) |
| [GET /v1/invoices](https://cryptanio.com/ru/docs/reference/list-invoices/) | [curl](https://cryptanio.com/files/examples/api/list-invoices.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-invoices.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-invoices.php) | [Go](https://cryptanio.com/files/examples/api/list-invoices.go) | [Rust](https://cryptanio.com/files/examples/api/list-invoices.rs) | [Python](https://cryptanio.com/files/examples/api/list-invoices.py) |
| [GET /v1/invoices/{id}](https://cryptanio.com/ru/docs/reference/get-invoice/) | [curl](https://cryptanio.com/files/examples/api/get-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-invoice.php) | [Go](https://cryptanio.com/files/examples/api/get-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/get-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/get-invoice.py) |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ru/docs/reference/cancel-invoice/) | [curl](https://cryptanio.com/files/examples/api/cancel-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/cancel-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/cancel-invoice.php) | [Go](https://cryptanio.com/files/examples/api/cancel-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/cancel-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/cancel-invoice.py) |
| [POST /v1/endpoints](https://cryptanio.com/ru/docs/reference/create-endpoint/) | [curl](https://cryptanio.com/files/examples/api/create-endpoint.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-endpoint.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-endpoint.php) | [Go](https://cryptanio.com/files/examples/api/create-endpoint.go) | [Rust](https://cryptanio.com/files/examples/api/create-endpoint.rs) | [Python](https://cryptanio.com/files/examples/api/create-endpoint.py) |
| [GET /v1/endpoints](https://cryptanio.com/ru/docs/reference/list-endpoints/) | [curl](https://cryptanio.com/files/examples/api/list-endpoints.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-endpoints.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-endpoints.php) | [Go](https://cryptanio.com/files/examples/api/list-endpoints.go) | [Rust](https://cryptanio.com/files/examples/api/list-endpoints.rs) | [Python](https://cryptanio.com/files/examples/api/list-endpoints.py) |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/ru/docs/reference/delete-endpoint/) | [curl](https://cryptanio.com/files/examples/api/delete-endpoint.sh) | [Node.js](https://cryptanio.com/files/examples/api/delete-endpoint.mjs) | [PHP](https://cryptanio.com/files/examples/api/delete-endpoint.php) | [Go](https://cryptanio.com/files/examples/api/delete-endpoint.go) | [Rust](https://cryptanio.com/files/examples/api/delete-endpoint.rs) | [Python](https://cryptanio.com/files/examples/api/delete-endpoint.py) |
| [GET /v1/stream](https://cryptanio.com/ru/docs/reference/stream-events/) | [curl](https://cryptanio.com/files/examples/api/stream-events.sh) | [Node.js](https://cryptanio.com/files/examples/api/stream-events.mjs) | [PHP](https://cryptanio.com/files/examples/api/stream-events.php) | [Go](https://cryptanio.com/files/examples/api/stream-events.go) | [Rust](https://cryptanio.com/files/examples/api/stream-events.rs) | [Python](https://cryptanio.com/files/examples/api/stream-events.py) |
| [GET /v1/health](https://cryptanio.com/ru/docs/reference/get-health/) | [curl](https://cryptanio.com/files/examples/api/get-health.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-health.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-health.php) | [Go](https://cryptanio.com/files/examples/api/get-health.go) | [Rust](https://cryptanio.com/files/examples/api/get-health.rs) | [Python](https://cryptanio.com/files/examples/api/get-health.py) |
| [GET /v1/chains](https://cryptanio.com/ru/docs/reference/list-chains/) | [curl](https://cryptanio.com/files/examples/api/list-chains.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-chains.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-chains.php) | [Go](https://cryptanio.com/files/examples/api/list-chains.go) | [Rust](https://cryptanio.com/files/examples/api/list-chains.rs) | [Python](https://cryptanio.com/files/examples/api/list-chains.py) |
| [POST /v1/simulate](https://cryptanio.com/ru/docs/reference/simulate/) | [curl](https://cryptanio.com/files/examples/api/simulate.sh) | [Node.js](https://cryptanio.com/files/examples/api/simulate.mjs) | [PHP](https://cryptanio.com/files/examples/api/simulate.php) | [Go](https://cryptanio.com/files/examples/api/simulate.go) | [Rust](https://cryptanio.com/files/examples/api/simulate.rs) | [Python](https://cryptanio.com/files/examples/api/simulate.py) |
