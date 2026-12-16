# Руководства по интеграции

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Русский** · [한국어](README.ko.md) · [日本語](README.ja.md)

[Главная](../README.ru.md) · [Быстрый старт](../docs/ru/quick-start.md) · [Примеры](../examples/README.ru.md) · [Sandbox](../docs/ru/sandbox.md)

Начните с локальной демонстрации в выбранном руководстве. Выполняйте команды из корня репозитория. Для Node.js 24 LTS дополнительные пакеты не нужны. Демо работают на локальных данных без ключа API.

| Руководство | Инструменты |
| --- | --- |
| [Как принимать оплату в ETH на Python и Flask](python-crypto-payments/README.ru.md) | Python 3.10+ · Flask 3.1.3 |
| [Как принимать USDT в сети Ethereum на PHP](php-usdt-payments/README.ru.md) | PHP 8.1+ · cURL · Python 3.10+ |
| [Как проверить оплату инвойса в Telegram-боте](telegram-payment-bot/README.ru.md) | Node.js 24 |
| [Как подтвердить заказ один раз при повторной доставке вебхука](webhook-order-confirmation/README.ru.md) | Node.js 24 · SQLite |
| [Мониторинг нескольких адресов в одном проекте](wallet-monitoring/README.ru.md) | Node.js 18+ |
| [От корзины магазина до счёта в USDT](shopping-cart/README.ru.md) | Node.js 24 |
| [Страница для сбора пожертвований через Cryptanio Pay](crypto-donations/README.ru.md) | Node.js 24 |
| [Как открыть доступ на 30 дней после оплаты инвойса](subscription-access/README.ru.md) | Node.js 24 · SQLite |
| [Как показывать события платежей в реальном времени](realtime-events/README.ru.md) | Node.js 18+ |
| [Проверка оплаты до и после истечения срока инвойса](sandbox-payments/README.ru.md) | Node.js 18+ |

## Запуск всех десяти примеров и тестов

Bash · Python 3.10+ · PHP 8.1+ · cURL · Node.js 24 LTS · [GitHub Actions](../.github/workflows/check.yml)

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 tests/docs.py
bash tests/guides.sh
```

**Храните ключи на сервере. Не переводите средства на тестовый адрес. Уведомления Sandbox могут получить реальные люди.**
