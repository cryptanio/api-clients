<img src="assets/mark.svg" width="64" alt="">

# Клиенты API Cryptanio

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Русский** · [한국어](README.ko.md) · [日本語](README.ja.md)

**Подключите свой сервер к [Cryptanio](https://cryptanio.com/ru/), чтобы принимать криптоплатежи, выставлять счета и отслеживать адреса кошельков.** Каждый из девяти клиентов поддерживает все 17 операций публичного REST API v1, включая поток событий и симуляцию платежей в Sandbox.

[Быстрый старт](docs/ru/quick-start.md) · [Справочник API](docs/ru/api.md) · [OpenAPI](openapi/openapi.json) · [Примеры](examples/README.ru.md) · [Руководства по интеграции](guides/README.ru.md) · [Документация на сайте](https://cryptanio.com/ru/docs.html)

## Первый запрос без ключа

Выполните команду из корня репозитория. Понадобится Python 3.10 или новее. Дополнительные пакеты не нужны.

```sh
python3 clients/python/health.py
```

Клиент отправит запрос `GET /v1/health` и выведет состояние сервиса в формате JSON. Перед симуляцией проверьте, есть ли `sandbox_v1` в массиве `capabilities`.

## Выберите клиент

В инструкции для каждого языка показано, как подключить клиент и выполнить тот же запрос.

| Клиент | Требования |
| --- | --- |
| [Python](clients/python/README.ru.md) | Python 3.10+ |
| [Node.js](clients/node/README.ru.md) | Node.js 18+ |
| [TypeScript](clients/typescript/README.ru.md) | Node.js 24.3+ |
| [PHP](clients/php/README.ru.md) | PHP 8.1+, cURL |
| [Go](clients/go/README.ru.md) | Go 1.22+ |
| [Rust](clients/rust/README.ru.md) | Rust 2021, Cargo, reqwest 0.12, serde_json 1 |
| [Java](clients/java/README.ru.md) | JDK 17+, Gson |
| [C#](clients/csharp/README.ru.md) | .NET 10 |
| [Bash](clients/bash/README.ru.md) | Bash 3.2+, curl 8.4+, jq 1.6+ |

## Руководства по интеграции

В каждом руководстве есть пример, который запускается без ключей, и тесты для локальной проверки.

- [Как принимать оплату в ETH на Python и Flask](guides/python-crypto-payments/README.ru.md)
- [Как проверить оплату инвойса в Telegram-боте](guides/telegram-payment-bot/README.ru.md)
- [Как подтвердить заказ один раз при повторной доставке вебхука](guides/webhook-order-confirmation/README.ru.md)

**[Все 10 руководств](guides/README.ru.md)**

## Как проверить оплату в Sandbox

1. Создайте [тестовый ключ](docs/ru/authentication.md) с нужными правами. Храните его на сервере. У Live и Sandbox один адрес `https://api.cryptanio.com/v1`. Ключ `ck_test_…` выбирает Sandbox, а `ck_live_…` — Live.
2. В [Sandbox](docs/ru/sandbox.md) создайте инвойс с заданным способом оплаты. Смоделируйте платёж через `POST /v1/simulate` и проверьте статус инвойса. **Никогда не переводите средства на тестовый адрес.**
3. Проверьте [доставку вебхуков](docs/ru/webhooks.md). Сверяйте подпись по исходному телу запроса и обрабатывайте каждый `event_id` только один раз.

## Перед приёмом реальных платежей

- **Исключите повторное создание инвойса.** До отправки запроса сохраните его тело и `Idempotency-Key`. После тайм-аута повторите запрос с тем же телом и ключом.
- **Сохраняйте платёжные реквизиты точно.** Передавайте суммы строками. Если API вернул `payment_route`, покажите обязательный тег, memo, комментарий или reference без изменений.
- **Проверяйте оплату на сервере.** Сверьте статус инвойса до выполнения заказа. Покупатель может вернуться со страницы оплаты, не заплатив.

## Материалы для интеграции

[Ошибки и повторные запросы](docs/ru/errors.md) · [Лимиты](docs/ru/limits.md) · [Вопросы и ответы](docs/ru/faq.md) · [Инструкция для ИИ](ai/integration.ru.md) · [MCP](https://cryptanio.com/ru/mcp/)

[Участие в проекте и тесты](CONTRIBUTING.ru.md) · [Безопасность](SECURITY.ru.md) · [История изменений](CHANGELOG.ru.md) · [Поддержка](https://cryptanio.com/ru/contact/)

© 2026 Cryptanio. [Лицензия MIT](LICENSE) распространяется на код клиентов, примеры и документацию. Для работы с сервисом действуют [условия использования Cryptanio](https://cryptanio.com/ru/terms/).
