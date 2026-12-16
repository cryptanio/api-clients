# Страница для сбора пожертвований через Cryptanio Pay

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Русский** · [한국어](README.ko.md) · [日本語](README.ja.md)

[Все руководства](../README.ru.md) · [page.mjs](page.mjs) · [page.test.mjs](page.test.mjs) · [template.html](template.html)

Мастерская печати собирает деньги на бумагу и краску. Адаптируйте её страницу для своего проекта и объясните, на что пойдут пожертвования.

## Локальный запуск

Выполняйте команды из корня репозитория. Для Node.js 24 LTS дополнительные пакеты не нужны. Демо работают на локальных данных без ключа API.

```sh
node guides/crypto-donations/page.mjs > preview.html
node --test guides/crypto-donations/page.test.mjs
```

Откройте `preview.html` локально. Кнопка раскроет пояснение без перехода в Pay. Замените название, заголовок, текст и значение `lang` в `template.html`. Сохраните метку `<!-- action -->`. Измените подписи кнопок в `page.mjs` и заново создайте файл.

## Как подключить настоящую страницу донатов

В Sandbox нет Pay. Скопируйте из кабинета публичную ссылку для пожертвований в `CRYPTANIO_DONATION_URL`. Нужен точный адрес `https://pay.cryptanio.com/d/<slug>` без завершающего слеша, параметров и фрагмента. Не вставляйте ключ API или личную ссылку на инвойс.

```sh
node guides/crypto-donations/page.mjs --link > donate.html
```

Откройте `donate.html` локально. Теперь кнопка ведёт на публичную страницу Pay. Сверьте адрес страницы, получателя и доступные способы оплаты с настройками в кабинете. Для проверки ничего переводить не нужно. Команда только создаёт локальный файл, страница остаётся неопубликованной.

[Cryptanio Wiki · Как принимать криптодонаты прямо на свой кошелёк](https://cryptanio.com/ru/wiki/kak-prinimat-kriptodonaty/)
