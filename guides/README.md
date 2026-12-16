# Integration guides

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Home](../README.md) · [Quick start](../docs/quick-start.md) · [Examples](../examples/README.md) · [Sandbox](../docs/sandbox.md)

Start with the local demo in each guide. Run commands from the repository root. Node.js 24 LTS needs no extra packages. The demos use local data and require no API key.

| Guide | Tools |
| --- | --- |
| [Accept an ETH payment with Python and Flask](python-crypto-payments/README.md) | Python 3.10+ · Flask 3.1.3 |
| [Accept USDT on Ethereum with PHP](php-usdt-payments/README.md) | PHP 8.1+ · cURL · Python 3.10+ |
| [Test a Telegram payment bot with a Cryptanio invoice](telegram-payment-bot/README.md) | Node.js 24 |
| [Confirm an order once with a signed webhook](webhook-order-confirmation/README.md) | Node.js 24 · SQLite |
| [Monitor multiple wallet addresses in one project](wallet-monitoring/README.md) | Node.js 18+ |
| [From shopping cart to USDT invoice](shopping-cart/README.md) | Node.js 24 |
| [Build a donation page with Cryptanio Pay](crypto-donations/README.md) | Node.js 24 |
| [Grant 30 days of access for a paid invoice](subscription-access/README.md) | Node.js 24 · SQLite |
| [Display payment events as they arrive](realtime-events/README.md) | Node.js 18+ |
| [Test a payment before and after invoice expiry](sandbox-payments/README.md) | Node.js 18+ |

## Run all ten examples and tests

Bash · Python 3.10+ · PHP 8.1+ · cURL · Node.js 24 LTS · [GitHub Actions](../.github/workflows/check.yml)

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 tests/docs.py
bash tests/guides.sh
```

**Keep secrets on your server. Never transfer funds to a test address. Sandbox notifications can reach real recipients.**
