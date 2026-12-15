# Display payment events as they arrive

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[All guides](../README.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API reference](../../docs/api.md)

Connect a server-side dashboard to `GET /v1/stream` using Server-Sent Events (SSE). The example prints only the event ID and type. Keep the Bearer key out of browser code and URLs.

## Run locally

Use Node.js 18 or later. Run both commands from the repository root. No packages, API key or network access are needed for the demo or tests.

```sh
node guides/realtime-events/main.mjs
node --test guides/realtime-events/main.test.mjs
```

The demo prints `payment.pending` for event `201`, `payment.confirmed` for `202`, then `{"received":2}`. It splits a UTF-8 character between chunks on purpose.

## What the code does

`streamEvents()` returns bytes. One chunk can contain half a character or several messages. The `consume` function keeps a single `TextDecoder`, handles LF, CR and CRLF line breaks and joins consecutive `data:` lines with a newline. Only a blank line ends a record.

The parser ignores heartbeat comments and reads JSON from `event: payment` frames. This is a `StreamEvent`. Use its `event_type` to identify the change. A `payment` object is not guaranteed to be present.

## Run in Sandbox

Keep `CRYPTANIO_API_KEY` on the server. The example accepts only a `ck_test_…` key and checks that `GET /v1/health` reports `sandbox_v1` before sending the key.

Give the key the `stream` permission for your test project. Start the listener first, then simulate a payment for that project in Account.

```sh
node guides/realtime-events/main.mjs --sandbox
```

The listener stops after three messages, 60 seconds of listening, or Ctrl+C. Returning `false` from the callback also stops it. The reader is cancelled and its lock released. A count of zero means no complete matching record arrived during the session.

**Never transfer funds to a test address. Sandbox notifications can reach real recipients.**

## Limits and troubleshooting

Malformed JSON, invalid UTF-8 or a frame over the example’s 65,536-character limit stops the reader. An unfinished final record is discarded. HTTP `403` calls for checking permissions. The client never reconnects automatically. `retry: 5000` suggests a five-second wait. There is no `Last-Event-ID` replay. After a gap, fetch available history with `listEvents` and deduplicate by `event_id`. Check the invoice separately before fulfilling an order.

[Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md) · [Errors and retries](../../docs/errors.md)

[Cryptanio Wiki · What transaction confirmations mean](https://cryptanio.com/wiki/transaction-confirmations/)
