# Быстрый старт

[English](../quick-start.md) · [简体中文](../zh-CN/quick-start.md) · [Español](../es/quick-start.md) · [Português](../pt/quick-start.md) · [Deutsch](../de/quick-start.md) · [Français](../fr/quick-start.md) · **Русский** · [한국어](../ko/quick-start.md) · [日本語](../ja/quick-start.md)

[Главная](../../README.ru.md) · [Справочник API](api.md) · [Примеры](../../examples/README.ru.md)

Вы можете проверить доступность API и узнать, какие функции включены, без регистрации и ключа. Все команды ниже отправляют один запрос `GET /v1/health` и не меняют данные.

Выберите команду для своего языка. При первой сборке могут загрузиться зависимости.

## Запуск из корня репозитория

| Клиент | macOS / Linux |
| --- | --- |
| [Python](../../clients/python/README.ru.md) | `python3 clients/python/health.py` |
| [Node.js](../../clients/node/README.ru.md) | `node clients/node/health.mjs` |
| [TypeScript](../../clients/typescript/README.ru.md) | `node clients/typescript/health.mts` |
| [PHP](../../clients/php/README.ru.md) | `php clients/php/health.php` |
| [Go](../../clients/go/README.ru.md) | `(cd clients/go && go run ./cmd/health)` |
| [Rust](../../clients/rust/README.ru.md) | `cargo run --locked --manifest-path clients/rust/Cargo.toml --example health` |
| [Java](../../clients/java/README.ru.md) | `(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)` |
| [C#](../../clients/csharp/README.ru.md) | `dotnet run --project clients/csharp/Health.csproj` |
| [Bash](../../clients/bash/README.ru.md) | `bash clients/bash/cryptanio.sh getHealth` |

## Пример ответа

```json
{
  "status": "ok",
  "version": "1.1.3 27",
  "capabilities": [
    "sandbox_v1"
  ]
}
```

В вашем ответе версия и список возможностей могут отличаться. Если в `capabilities` есть `sandbox_v1`, можно переходить к тестовым платежам.

## Как подключить приложение

Вызывайте API с сервера приложения. Для первых тестов выберите Sandbox. Чтобы принимать реальные платежи, переключитесь на Live и настройте в кабинете адреса для приёма средств.

- Подтвердите аккаунт. Для Live подключите нужную услугу в разделе [«Мои услуги»](https://account.cryptanio.com/finance/services). В Sandbox можно работать без платной услуги.
- Создайте [ключ API](https://account.cryptanio.com/api-keys) с минимальными правами и сохраните его на сервере.
- Теперь можно [отслеживать адрес](https://cryptanio.com/ru/docs.html#quickstart), [создать инвойс](https://cryptanio.com/ru/docs.html#invoices) или [получать события](https://cryptanio.com/ru/docs.html#webhooks).

Примеры с авторизацией берут ключ из переменной окружения. Перед запуском проверьте его префикс. Ключ `ck_test_…` работает в Sandbox, а `ck_live_…` — в Live. Операции записи в Live могут расходовать лимиты вашей услуги.

[Начать с Sandbox без перевода криптовалюты](https://cryptanio.com/ru/docs.html#sandbox)

[Авторизация](authentication.md) · [Sandbox](sandbox.md) · [Ошибки и безопасные повторы](errors.md) · [Сети и ограничения](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
