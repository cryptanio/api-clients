# Cryptanio · Bash

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Inicio](../../README.es.md) · [Inicio rápido](../../docs/es/quick-start.md) · [Referencia de la API](../../docs/es/api.md) · [Ejemplos](../../examples/README.es.md)

**Requisitos**  Bash 3.2+, curl 8.4+, jq 1.6+

## Inicio rápido

Llama a `GET /v1/health` sin clave para consultar el estado y las funciones disponibles de la API sin crear datos.

## Ejecutar desde la raíz del repositorio

```sh
bash clients/bash/cryptanio.sh getHealth
```

## Integración en tu aplicación

Pasa el nombre del método y los argumentos JSON al script. Usa `-` para leer el cuerpo de la entrada estándar. Guarda la clave en el entorno del servidor.

[`cryptanio.sh`](cryptanio.sh)

## Consultar los últimos eventos

Define `CRYPTANIO_API_KEY` y `CRYPTANIO_PROJECT_ID` en tu servidor. La clave debe tener permiso de lectura de `events` en ese proyecto. El ejemplo solicita hasta 25 eventos.

```bash
jq -nc --arg project "${CRYPTANIO_PROJECT_ID:?}" \
  '{project: $project, limit: 25}' | bash clients/bash/cryptanio.sh listEvents -
```

[Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md) · [Errores y reintentos seguros](../../docs/es/errors.md) · [Redes y límites](../../docs/es/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Referencia de la API · v1

| Bash | HTTP |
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
bash tests/run.sh bash
```

[Cómo contribuir](../../CONTRIBUTING.es.md)
