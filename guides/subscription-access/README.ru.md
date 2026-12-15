# Как открыть доступ на 30 дней после оплаты инвойса

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Русский** · [한국어](README.ko.md) · [日本語](README.ja.md)

[Все руководства](../README.ru.md) · [access.mjs](access.mjs) · [access.test.mjs](access.test.mjs) · [Node.js SDK](../../clients/node/README.ru.md) · [Sandbox](../../docs/ru/sandbox.md)

Читатель платит 0,01 ETH за 30 дней доступа. Срок рассчитывает ваше приложение по оплаченным инвойсам. Автоматического списания с кошелька нет. В Sandbox недоступны Pay и встроенные подписки Cryptanio.

## Локальный запуск

Выполняйте команды из корня репозитория. Для Node.js 24 LTS дополнительные пакеты не нужны. Демо работают на локальных данных без ключа API.

```sh
node guides/subscription-access/access.mjs
node --test guides/subscription-access/access.test.mjs
```

Первая проверка вернёт `granted`, повторная — `duplicate`. В примере платёж 1 января даёт доступ до 12:00 UTC 31 января. SQLite учитывает каждый инвойс один раз. При досрочном продлении 30 дней добавляются к оставшемуся сроку. Если доступ уже закончился, новый период начинается с момента оплаты.

## Проверка в Sandbox

Создайте в Sandbox инвойс на 0,01 ETH в сети Ethereum с уникальным для этого периода `reference`. Смоделируйте подтверждённый платёж. Задайте `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` и `CRYPTANIO_REFERENCE` по сохранённому заказу. В `CRYPTANIO_API_KEY` укажите ключ `ck_test_` с правом чтения `invoices`.

```sh
node guides/subscription-access/access.mjs --sandbox
```

Команда дважды запрашивает инвойс. Для продления нужен статус `paid` без ожидания решения продавца. Полученная сумма `paid` должна точно совпадать с `amount_raw`. При `hold` срок не продлевается. Если произошла ошибка, проверьте заказ, сумму и часы сервера. Пример хранит данные в памяти. В своём приложении используйте постоянную базу и связывайте заказ с аккаунтом на сервере.

**Храните ключи на сервере. Не переводите средства на тестовый адрес. Уведомления Sandbox могут получить реальные люди.**

[Cryptanio Wiki · Как принимать оплату криптовалютой за подписку](https://cryptanio.com/ru/wiki/kak-prinimat-oplatu-kriptovalyutoy-za-podpisku/)
