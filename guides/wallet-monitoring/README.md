# Monitor multiple wallet addresses in one project

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[All guides](../README.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API reference](../../docs/api.md)

Build a dashboard that shows which addresses have recent incoming activity. A row can show a reversal even if the same transfer was confirmed earlier. The report does not calculate a balance.

## Run locally

Use Node.js 18 or later. Run both commands from the repository root. No packages, API key or network access are needed for the demo or tests.

```sh
node guides/wallet-monitoring/main.mjs
node --test guides/wallet-monitoring/main.test.mjs
```

Watch `102` has two changes. Its latest event is `payment.rolled_back`. Watch `101` has one `payment.pending` event.

## What the code does

`report` calls `listWatches` and `listEvents` once each, filtering both by project and network. It indexes active Monitoring watches by their string IDs and joins events using `watch_id`. Two changes to the same transfer count separately. A duplicate `event_id` counts once.

The first matching event per watch sets `latest` because the API returns the newest entries first. Outgoing transfers and records without an incoming payment are skipped. A watch with no matching events stays visible with `changes: 0`.

## Run in Sandbox

Keep `CRYPTANIO_API_KEY` on the server. The example accepts only a `ck_test_…` key and checks that `GET /v1/health` reports `sandbox_v1` before sending the key.

Set `CRYPTANIO_PROJECT_ID` to a Monitoring project and `CRYPTANIO_CHAIN` to a network code such as `ethereum`. Grant read access to `watches` and `events`. Add two test addresses in Account and simulate a payment on one of them. This command only reads the report.

```sh
node guides/wallet-monitoring/main.mjs --sandbox
```

To register an address through the API instead, enable writes to `watches`, set `CRYPTANIO_ADDRESS` and run `node guides/wallet-monitoring/main.mjs --sandbox add` once per address. Keep the returned `watch_id`. The example selects the network’s native coin. After a timeout, check Account before trying again.

**Never transfer funds to a test address. Sandbox notifications can reach real recipients.**

## Limits and troubleshooting

The report reads up to 100 watches and the 50 newest events for the selected project and network. If `more_watches` or `more_events` is true, pass that list’s `next_before` as `before` with the same filters to continue. An empty result can mean the network or project is wrong. For HTTP `403` check both scopes and the project restriction.

[Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md) · [Errors and retries](../../docs/errors.md)

[Cryptanio Wiki · How to monitor multiple crypto wallets in one place](https://cryptanio.com/wiki/monitor-multiple-crypto-wallets/)
