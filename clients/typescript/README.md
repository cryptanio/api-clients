# Cryptanio · TypeScript

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Home](../../README.md) · [Quick start](../../docs/quick-start.md) · [API reference](../../docs/api.md) · [Examples](../../examples/README.md)

**Requirements**  Node.js 24.3+ · TypeScript 5.9+ (`tsc`) · `@types/node`

## Quick start

Call `GET /v1/health` without a key. It reads the current API status and capabilities without creating any data.

## Run from the repository root

```sh
node clients/typescript/health.mts
```

[health.mts](health.mts)

## Add to your application

Keep the TypeScript module and its declarations together. Preserve the sibling Node.js directory for the shared runtime.

[`cryptanio.mjs`](cryptanio.mjs) · [`cryptanio.d.mts`](cryptanio.d.mts) · [`../node/cryptanio.mjs`](../node/cryptanio.mjs)

## Read the latest events

Set `CRYPTANIO_API_KEY` and `CRYPTANIO_PROJECT_ID` on your server. Use a key with `events` read access for this project. The sample requests up to 25 events.

```ts
import { Cryptanio, type EventList } from './cryptanio.mjs';

const key = process.env.CRYPTANIO_API_KEY;
const project = process.env.CRYPTANIO_PROJECT_ID;
if (!key || !project) throw new Error('Set the API key and project ID');
const api = new Cryptanio(key);
const page: EventList = await api.listEvents({ project, limit: 25 });
```

[Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md) · [Errors and safe retries](../../docs/errors.md) · [Networks and limits](../../docs/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API reference · v1

| TypeScript | HTTP |
| --- | --- |
| `createWatch` | [POST /v1/watches](https://cryptanio.com/docs/reference/create-watch/) |
| `listWatches` | [GET /v1/watches](https://cryptanio.com/docs/reference/list-watches/) |
| `getWatch` | [GET /v1/watches/{id}](https://cryptanio.com/docs/reference/get-watch/) |
| `deleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/docs/reference/delete-watch/) |
| `listEvents` | [GET /v1/events](https://cryptanio.com/docs/reference/list-events/) |
| `listPayments` | [GET /v1/payments](https://cryptanio.com/docs/reference/list-payments/) |
| `createInvoice` | [POST /v1/invoices](https://cryptanio.com/docs/reference/create-invoice/) |
| `listInvoices` | [GET /v1/invoices](https://cryptanio.com/docs/reference/list-invoices/) |
| `getInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/docs/reference/get-invoice/) |
| `cancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/docs/reference/cancel-invoice/) |
| `createEndpoint` | [POST /v1/endpoints](https://cryptanio.com/docs/reference/create-endpoint/) |
| `listEndpoints` | [GET /v1/endpoints](https://cryptanio.com/docs/reference/list-endpoints/) |
| `deleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/docs/reference/delete-endpoint/) |
| `streamEvents` | [GET /v1/stream](https://cryptanio.com/docs/reference/stream-events/) |
| `getHealth` | [GET /v1/health](https://cryptanio.com/docs/reference/get-health/) |
| `listChains` | [GET /v1/chains](https://cryptanio.com/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/docs/reference/simulate/) |

## Local tests

These tests use a local HTTP server and synthetic data. No Cryptanio account or API key is needed.

```sh
bash tests/run.sh typescript
```

[Contributing](../../CONTRIBUTING.md)
