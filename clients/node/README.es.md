# Cryptanio · Node.js

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Inicio](../../README.es.md) · [Inicio rápido](../../docs/es/quick-start.md) · [Referencia de la API](../../docs/es/api.md) · [Ejemplos](../../examples/README.es.md)

**Requisitos**  Node.js 18+

## Inicio rápido

Llama a `GET /v1/health` sin clave para consultar el estado y las funciones disponibles de la API sin crear datos.

## Ejecutar desde la raíz del repositorio

```sh
node clients/node/health.mjs
```

[health.mjs](health.mjs)

## Integración en tu aplicación

Copia el archivo fuente junto al script de tu servidor.

[`cryptanio.mjs`](cryptanio.mjs)

## Consultar los últimos eventos

Define `CRYPTANIO_API_KEY` y `CRYPTANIO_PROJECT_ID` en tu servidor. La clave debe tener permiso de lectura de `events` en ese proyecto. El ejemplo solicita hasta 25 eventos.

```js
import { Cryptanio } from './cryptanio.mjs';

const key = process.env.CRYPTANIO_API_KEY;
const project = process.env.CRYPTANIO_PROJECT_ID;
if (!key || !project) throw new Error('Set the API key and project ID');
const api = new Cryptanio(key);
const page = await api.listEvents({ project, limit: 25 });
```

[Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md) · [Errores y reintentos seguros](../../docs/es/errors.md) · [Redes y límites](../../docs/es/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Referencia de la API · v1

| Node.js | HTTP |
| --- | --- |
| `createWatch` | [POST /v1/watches](https://cryptanio.com/es/docs/reference/create-watch/) |
| `listWatches` | [GET /v1/watches](https://cryptanio.com/es/docs/reference/list-watches/) |
| `getWatch` | [GET /v1/watches/{id}](https://cryptanio.com/es/docs/reference/get-watch/) |
| `deleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/es/docs/reference/delete-watch/) |
| `listEvents` | [GET /v1/events](https://cryptanio.com/es/docs/reference/list-events/) |
| `listPayments` | [GET /v1/payments](https://cryptanio.com/es/docs/reference/list-payments/) |
| `createInvoice` | [POST /v1/invoices](https://cryptanio.com/es/docs/reference/create-invoice/) |
| `listInvoices` | [GET /v1/invoices](https://cryptanio.com/es/docs/reference/list-invoices/) |
| `getInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/es/docs/reference/get-invoice/) |
| `cancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/es/docs/reference/cancel-invoice/) |
| `createEndpoint` | [POST /v1/endpoints](https://cryptanio.com/es/docs/reference/create-endpoint/) |
| `listEndpoints` | [GET /v1/endpoints](https://cryptanio.com/es/docs/reference/list-endpoints/) |
| `deleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/es/docs/reference/delete-endpoint/) |
| `streamEvents` | [GET /v1/stream](https://cryptanio.com/es/docs/reference/stream-events/) |
| `getHealth` | [GET /v1/health](https://cryptanio.com/es/docs/reference/get-health/) |
| `listChains` | [GET /v1/chains](https://cryptanio.com/es/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/es/docs/reference/simulate/) |

## Pruebas locales

Las pruebas usan un servidor HTTP local y datos ficticios. No necesitas una cuenta de Cryptanio ni una clave de API.

```sh
bash tests/run.sh node
```

[Cómo contribuir](../../CONTRIBUTING.es.md)
