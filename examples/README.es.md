# Ejemplos

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Inicio](../README.es.md) · [Guías de integración](../guides/README.es.md) · [Inicio rápido](../docs/es/quick-start.md) · [Referencia de la API](../docs/es/api.md)

## Sandbox · Node.js 18+

Usa una clave de prueba con acceso a facturas y permiso de simulación. Elige una red con una dirección de prueba en el proyecto. Se usa el activo nativo. Los avisos pueden llegar a los destinatarios reales configurados en Sandbox.

Ejecuta cada paso por separado. Guarda una nueva `CRYPTANIO_IDEMPOTENCY_KEY` antes de cada escritura. Reutilízala solo al repetir ese paso con los mismos datos.

[sandbox.mjs](sandbox.mjs) · [Autenticación](../docs/es/authentication.md) · [Sandbox](../docs/es/sandbox.md)

`CRYPTANIO_API_KEY` (`ck_test_…`) · `CRYPTANIO_PROJECT_ID` · `CRYPTANIO_CHAIN` (`ethereum`) · `CRYPTANIO_AMOUNT` (`0.01`)

| Node.js | Datos de entrada | Resultado |
| --- | --- | --- |
| `node examples/sandbox.mjs create` | `CRYPTANIO_IDEMPOTENCY_KEY` ① | `invoice_id` → `CRYPTANIO_INVOICE_ID` |
| `node examples/sandbox.mjs pending` | `CRYPTANIO_INVOICE_ID` + `CRYPTANIO_IDEMPOTENCY_KEY` ② | `transaction_id` → `CRYPTANIO_TRANSACTION_ID` |
| `node examples/sandbox.mjs confirmed` | `CRYPTANIO_INVOICE_ID` + `CRYPTANIO_TRANSACTION_ID` + `CRYPTANIO_IDEMPOTENCY_KEY` ③ | `invoice_status` |
| `node examples/sandbox.mjs status` | `CRYPTANIO_INVOICE_ID` | `invoice_status` |

## Vigilancias de Monitoring

En Account, crea un proyecto con el servicio Monitoring activo y una clave con permisos de vigilancias y eventos. Completa la verificación de la cuenta cuando se requiera. Copia el ID del proyecto desde su configuración; añade solo una dirección que realmente quieras vigilar.

[integration.mjs](integration.mjs)

```js
import { Cryptanio } from '../clients/node/cryptanio.mjs';
import { watchAddress } from './integration.mjs';

const api = new Cryptanio(process.env.CRYPTANIO_API_KEY);
const { CRYPTANIO_PROJECT_ID, CRYPTANIO_CHAIN, CRYPTANIO_ADDRESS } = process.env;
if (!CRYPTANIO_PROJECT_ID || !CRYPTANIO_CHAIN || !CRYPTANIO_ADDRESS) throw new Error('Missing input');
const watch = await watchAddress(api, CRYPTANIO_PROJECT_ID, CRYPTANIO_CHAIN, CRYPTANIO_ADDRESS);
```

## Facturas de Payments · Live

Para una factura interactiva, envía al comprador el `checkout_url` exacto de la creación. Los enlaces obtenidos después mediante consultas son de solo lectura.

Tu clave debe permitir `invoices` y Payments; la clave del ejemplo de Monitoring puede estar restringida a otro servicio. `Idempotency-Key` contiene 16-80 letras ASCII, dígitos, `-` y `_`. Repetir la misma solicitud normalizada con la misma clave devuelve la factura existente con `201`; cambiar el contenido devuelve `409 conflict`. Las claves de operación abarcan toda la cuenta. `reference` no las sustituye.

```js
import { startCheckout, hasPaid } from './integration.mjs';

const { invoiceId, checkoutUrl } = await startCheckout(api, {
  project: order.project, reference: order.reference, usd: '12.50'
}, order.operationKey);
```

Consulta la factura por API o mediante un webhook verificado. Comprueba los datos del pedido y del pago antes de entregarlo.

```js
const paid = await hasPaid(api, { project: order.project, invoiceId: order.invoiceId, reference: order.reference });
```

Muestra al comprador la red, el activo, la dirección, `amount` y el vencimiento devueltos. Si aparece `payment_route`, transmite su `kind` y su valor `value` exacto como cadena: destination_tag, memo, comment o reference es obligatorio para atribuir el pago a esta factura. El campo `reference` del pedido es independiente.

Usa el `payment_uri` devuelto para el QR de pago cuando esté presente. Una referencia Solana Pay no es un memo de la cartera: no sustituyas el URI por una dirección simple ni lo reconstruyas. Si la cartera no puede incluir el identificador obligatorio, ofrece al pagador `checkout_url` o una cartera compatible.

## Verificación de firmas

Verifica el HMAC sobre los bytes originales del cuerpo antes de analizar el JSON, incluidos espacios y saltos de línea. Comprobar la antigüedad limita la repetición, pero no sustituye la deduplicación persistente por event_id. Los ejemplos solo aceptan firmas hexadecimales de 64 caracteres y marcas de tiempo a menos de 300 segundos de la hora del servidor. Usa el secreto del destino de webhook concreto.

[Eventos de webhook](../docs/es/webhooks.md) · [Node.js](webhooks/webhook-node.mjs) · [Go](webhooks/webhook-go.go)

## Flujo SSE

Lee el flujo en el servidor y ciérralo al terminar.

[readStream](integration.mjs)

SSE sirve para integrar desde el servidor y mostrar datos en directo; no garantiza la entrega ni reproduce eventos perdidos. Usa un cliente HTTP de servidor con la cabecera Bearer. EventSource estándar del navegador no puede enviarla; no incluyas tu clave API en código del navegador ni en parámetros de URL.

Los mensajes usan event: payment y su propia estructura StreamEvent, no webhook v1 ni REST Event. Los comentarios empiezan con dos puntos; las señales de mantenimiento de conexión llegan aproximadamente cada 20 segundos. retry: 5000 es una indicación de reconexión. Tras desconectar, recupera el historial disponible de eventos de blockchain mediante events.

## Pruebas locales

Las pruebas usan un servidor HTTP local y datos ficticios. No necesitas una cuenta de Cryptanio ni una clave de API.

```sh
bash tests/run.sh examples
```

## HTTP · REST v1

Los ejemplos usan el modo elegido por tu clave API. Las escrituras Live pueden consumir cuotas del servicio. Las claves nunca se incluyen en los ejemplos; se leen de variables de entorno.

| HTTP | curl | JS | PHP | Go | Rust | Python |
| --- | --- | --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/es/docs/reference/create-watch/) | [curl](https://cryptanio.com/files/examples/api/create-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-watch.php) | [Go](https://cryptanio.com/files/examples/api/create-watch.go) | [Rust](https://cryptanio.com/files/examples/api/create-watch.rs) | [Python](https://cryptanio.com/files/examples/api/create-watch.py) |
| [GET /v1/watches](https://cryptanio.com/es/docs/reference/list-watches/) | [curl](https://cryptanio.com/files/examples/api/list-watches.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-watches.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-watches.php) | [Go](https://cryptanio.com/files/examples/api/list-watches.go) | [Rust](https://cryptanio.com/files/examples/api/list-watches.rs) | [Python](https://cryptanio.com/files/examples/api/list-watches.py) |
| [GET /v1/watches/{id}](https://cryptanio.com/es/docs/reference/get-watch/) | [curl](https://cryptanio.com/files/examples/api/get-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-watch.php) | [Go](https://cryptanio.com/files/examples/api/get-watch.go) | [Rust](https://cryptanio.com/files/examples/api/get-watch.rs) | [Python](https://cryptanio.com/files/examples/api/get-watch.py) |
| [DELETE /v1/watches/{id}](https://cryptanio.com/es/docs/reference/delete-watch/) | [curl](https://cryptanio.com/files/examples/api/delete-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/delete-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/delete-watch.php) | [Go](https://cryptanio.com/files/examples/api/delete-watch.go) | [Rust](https://cryptanio.com/files/examples/api/delete-watch.rs) | [Python](https://cryptanio.com/files/examples/api/delete-watch.py) |
| [GET /v1/events](https://cryptanio.com/es/docs/reference/list-events/) | [curl](https://cryptanio.com/files/examples/api/list-events.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-events.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-events.php) | [Go](https://cryptanio.com/files/examples/api/list-events.go) | [Rust](https://cryptanio.com/files/examples/api/list-events.rs) | [Python](https://cryptanio.com/files/examples/api/list-events.py) |
| [GET /v1/payments](https://cryptanio.com/es/docs/reference/list-payments/) | [curl](https://cryptanio.com/files/examples/api/list-payments.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-payments.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-payments.php) | [Go](https://cryptanio.com/files/examples/api/list-payments.go) | [Rust](https://cryptanio.com/files/examples/api/list-payments.rs) | [Python](https://cryptanio.com/files/examples/api/list-payments.py) |
| [POST /v1/invoices](https://cryptanio.com/es/docs/reference/create-invoice/) | [curl](https://cryptanio.com/files/examples/api/create-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-invoice.php) | [Go](https://cryptanio.com/files/examples/api/create-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/create-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/create-invoice.py) |
| [GET /v1/invoices](https://cryptanio.com/es/docs/reference/list-invoices/) | [curl](https://cryptanio.com/files/examples/api/list-invoices.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-invoices.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-invoices.php) | [Go](https://cryptanio.com/files/examples/api/list-invoices.go) | [Rust](https://cryptanio.com/files/examples/api/list-invoices.rs) | [Python](https://cryptanio.com/files/examples/api/list-invoices.py) |
| [GET /v1/invoices/{id}](https://cryptanio.com/es/docs/reference/get-invoice/) | [curl](https://cryptanio.com/files/examples/api/get-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-invoice.php) | [Go](https://cryptanio.com/files/examples/api/get-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/get-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/get-invoice.py) |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/es/docs/reference/cancel-invoice/) | [curl](https://cryptanio.com/files/examples/api/cancel-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/cancel-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/cancel-invoice.php) | [Go](https://cryptanio.com/files/examples/api/cancel-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/cancel-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/cancel-invoice.py) |
| [POST /v1/endpoints](https://cryptanio.com/es/docs/reference/create-endpoint/) | [curl](https://cryptanio.com/files/examples/api/create-endpoint.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-endpoint.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-endpoint.php) | [Go](https://cryptanio.com/files/examples/api/create-endpoint.go) | [Rust](https://cryptanio.com/files/examples/api/create-endpoint.rs) | [Python](https://cryptanio.com/files/examples/api/create-endpoint.py) |
| [GET /v1/endpoints](https://cryptanio.com/es/docs/reference/list-endpoints/) | [curl](https://cryptanio.com/files/examples/api/list-endpoints.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-endpoints.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-endpoints.php) | [Go](https://cryptanio.com/files/examples/api/list-endpoints.go) | [Rust](https://cryptanio.com/files/examples/api/list-endpoints.rs) | [Python](https://cryptanio.com/files/examples/api/list-endpoints.py) |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/es/docs/reference/delete-endpoint/) | [curl](https://cryptanio.com/files/examples/api/delete-endpoint.sh) | [Node.js](https://cryptanio.com/files/examples/api/delete-endpoint.mjs) | [PHP](https://cryptanio.com/files/examples/api/delete-endpoint.php) | [Go](https://cryptanio.com/files/examples/api/delete-endpoint.go) | [Rust](https://cryptanio.com/files/examples/api/delete-endpoint.rs) | [Python](https://cryptanio.com/files/examples/api/delete-endpoint.py) |
| [GET /v1/stream](https://cryptanio.com/es/docs/reference/stream-events/) | [curl](https://cryptanio.com/files/examples/api/stream-events.sh) | [Node.js](https://cryptanio.com/files/examples/api/stream-events.mjs) | [PHP](https://cryptanio.com/files/examples/api/stream-events.php) | [Go](https://cryptanio.com/files/examples/api/stream-events.go) | [Rust](https://cryptanio.com/files/examples/api/stream-events.rs) | [Python](https://cryptanio.com/files/examples/api/stream-events.py) |
| [GET /v1/health](https://cryptanio.com/es/docs/reference/get-health/) | [curl](https://cryptanio.com/files/examples/api/get-health.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-health.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-health.php) | [Go](https://cryptanio.com/files/examples/api/get-health.go) | [Rust](https://cryptanio.com/files/examples/api/get-health.rs) | [Python](https://cryptanio.com/files/examples/api/get-health.py) |
| [GET /v1/chains](https://cryptanio.com/es/docs/reference/list-chains/) | [curl](https://cryptanio.com/files/examples/api/list-chains.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-chains.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-chains.php) | [Go](https://cryptanio.com/files/examples/api/list-chains.go) | [Rust](https://cryptanio.com/files/examples/api/list-chains.rs) | [Python](https://cryptanio.com/files/examples/api/list-chains.py) |
| [POST /v1/simulate](https://cryptanio.com/es/docs/reference/simulate/) | [curl](https://cryptanio.com/files/examples/api/simulate.sh) | [Node.js](https://cryptanio.com/files/examples/api/simulate.mjs) | [PHP](https://cryptanio.com/files/examples/api/simulate.php) | [Go](https://cryptanio.com/files/examples/api/simulate.go) | [Rust](https://cryptanio.com/files/examples/api/simulate.rs) | [Python](https://cryptanio.com/files/examples/api/simulate.py) |
