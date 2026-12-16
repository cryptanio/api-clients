# Test a Telegram payment bot with a Cryptanio invoice

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guides](../README.md) · [Code](bot.mjs) · [Tests](bot.test.mjs) · [Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md)

A customer orders a physical mug. The bot issues a test invoice for 0.01 ETH, simulates a transfer and checks the invoice. It never sends a wallet address, collects funds or ships the mug. For digital goods or services sold inside Telegram, use [Telegram Stars](https://core.telegram.org/bots/payments-stars).

## Try the conversation offline

Use Node.js 24 from the repository root. You need no packages, account or tokens. Both services are simulated. The tests also exercise the Node.js client against a local HTTP server.

```sh
node guides/telegram-payment-bot/bot.mjs
node --test guides/telegram-payment-bot/bot.test.mjs
```

Expect `/invoice` to show `pending` and `/simulate` to show `paid`. This proves the conversation works with sample data. No message leaves your computer.

## Create a Sandbox invoice without Telegram

This step writes to Cryptanio. Configured Sandbox recipients may receive real notifications. Add an Ethereum test address to a Payments project and set these environment variables on the server.

- `CRYPTANIO_API_KEY` — a `ck_test_…` key with write access to `invoices` and `simulation`.
- `CRYPTANIO_PROJECT_ID` — the project ID.
- `CRYPTANIO_ORDER_REF` — a unique order reference, such as `mug-42`. Use 1–80 letters (A–Z, a–z), digits, underscores or hyphens.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox
```

The script checks `sandbox_v1`, creates the invoice and simulates confirmation if it is still pending. It reads the status again from the API. Check the invoice in your account. For a new order, use a fresh reference.

## Enable one private chat

This command contacts Telegram and sends real replies. Use a dedicated test bot with no active Telegram webhook or other poller. Store its token as `TELEGRAM_BOT_TOKEN` and your own numeric user ID as `TELEGRAM_USER_ID`. Keep both tokens out of chats and logs.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox --telegram
```

Send `/start`, then `/invoice`, `/simulate` and `/status`. The bot uses [getUpdates](https://core.telegram.org/bots/api#getupdates) and checks both the sender and the private chat. It ignores forwarded messages, groups and commands queued before startup. Stop with Ctrl+C.

## If the response is lost

Restart with the same project, reference and authorized user. Send `/invoice` to recover the order. The bot derives separate stable operation keys for creation and simulation. Changing the reference can create another invoice. If the process stops, check permissions, rate limits and competing Telegram connections. A status of `review` needs manual attention. This one-order example rejects Live keys.

[Cryptanio Wiki · How to accept crypto payments in a Telegram bot](https://cryptanio.com/wiki/accept-crypto-payments-telegram-bot/)
