# Referencia de la API · v1

[English](../api.md) · [简体中文](../zh-CN/api.md) · **Español** · [Português](../pt/api.md) · [Deutsch](../de/api.md) · [Français](../fr/api.md) · [Русский](../ru/api.md) · [한국어](../ko/api.md) · [日本語](../ja/api.md)

[Inicio](../../README.es.md) · [Inicio rápido](quick-start.md) · [Ejemplos](../../examples/README.es.md)

[Autenticación](authentication.md) · [Sandbox](sandbox.md) · [Errores y reintentos seguros](errors.md) · [Redes y límites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

| HTTP | Node.js · TypeScript · PHP · Java · Bash | Python · Rust | Go | C# |
| --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/es/docs/reference/create-watch/) | `createWatch` | `create_watch` | `CreateWatch` | `CreateWatchAsync` |
| [GET /v1/watches](https://cryptanio.com/es/docs/reference/list-watches/) | `listWatches` | `list_watches` | `ListWatches` | `ListWatchesAsync` |
| [GET /v1/watches/{id}](https://cryptanio.com/es/docs/reference/get-watch/) | `getWatch` | `get_watch` | `GetWatch` | `GetWatchAsync` |
| [DELETE /v1/watches/{id}](https://cryptanio.com/es/docs/reference/delete-watch/) | `deleteWatch` | `delete_watch` | `DeleteWatch` | `DeleteWatchAsync` |
| [GET /v1/events](https://cryptanio.com/es/docs/reference/list-events/) | `listEvents` | `list_events` | `ListEvents` | `ListEventsAsync` |
| [GET /v1/payments](https://cryptanio.com/es/docs/reference/list-payments/) | `listPayments` | `list_payments` | `ListPayments` | `ListPaymentsAsync` |
| [POST /v1/invoices](https://cryptanio.com/es/docs/reference/create-invoice/) | `createInvoice` | `create_invoice` | `CreateInvoice` | `CreateInvoiceAsync` |
| [GET /v1/invoices](https://cryptanio.com/es/docs/reference/list-invoices/) | `listInvoices` | `list_invoices` | `ListInvoices` | `ListInvoicesAsync` |
| [GET /v1/invoices/{id}](https://cryptanio.com/es/docs/reference/get-invoice/) | `getInvoice` | `get_invoice` | `GetInvoice` | `GetInvoiceAsync` |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/es/docs/reference/cancel-invoice/) | `cancelInvoice` | `cancel_invoice` | `CancelInvoice` | `CancelInvoiceAsync` |
| [POST /v1/endpoints](https://cryptanio.com/es/docs/reference/create-endpoint/) | `createEndpoint` | `create_endpoint` | `CreateEndpoint` | `CreateEndpointAsync` |
| [GET /v1/endpoints](https://cryptanio.com/es/docs/reference/list-endpoints/) | `listEndpoints` | `list_endpoints` | `ListEndpoints` | `ListEndpointsAsync` |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/es/docs/reference/delete-endpoint/) | `deleteEndpoint` | `delete_endpoint` | `DeleteEndpoint` | `DeleteEndpointAsync` |
| [GET /v1/stream](https://cryptanio.com/es/docs/reference/stream-events/) | `streamEvents` | `stream_events` | `StreamEvents` | `StreamEventsAsync` |
| [GET /v1/health](https://cryptanio.com/es/docs/reference/get-health/) | `getHealth` | `get_health` | `GetHealth` | `GetHealthAsync` |
| [GET /v1/chains](https://cryptanio.com/es/docs/reference/list-chains/) | `listChains` | `list_chains` | `ListChains` | `ListChainsAsync` |
| [POST /v1/simulate](https://cryptanio.com/es/docs/reference/simulate/) | `simulate` | `simulate` | `Simulate` | `SimulateAsync` |

## Vigilancias de Monitoring

Una vigilancia pertenece a un proyecto Monitoring. La misma dirección puede utilizarse en varios proyectos con reglas independientes de dirección y activos. Conecta listas de la libreta de direcciones y fuentes de direcciones en Account; esta API REST no expone sus comandos de gestión.

La lista se ordena por ID descendente. Si aparece `next_before`, pásalo como `before` en la siguiente solicitud y conserva el proyecto y los filtros. `limit` tiene como valor predeterminado 50 y se limita a 200. Guarda los ID como cadenas. Las vigilancias eliminadas dejan la lista activa; eliminarlas aquí no borra la dirección de otros proyectos ni de la libreta de direcciones.

## Eventos e historial

`/v1/events` devuelve eventos disponibles para la clave en todos los servicios; `/v1/payments` se limita a Payments. Filtra por project, address, chain, type, watch_id y tx_id. `before` es un cursor de ID, no una fecha; no existe filtro from/to. `next_before` permite obtener la página siguiente.

El historial de eventos detectados está disponible durante un máximo de 30 días. No es un archivo de todos los mensajes entregados: no se garantiza recuperar mensajes notice y webhook.test mediante él. REST Event tiene su propio esquema, independiente de los webhooks; pueden añadirse campos dentro de v1.

## Estados de pagos y facturas

El estado de un pago en blockchain y el de un pedido son diferentes. payment.pending indica la detección antes de tener suficientes confirmaciones; payment.confirmed significa que se alcanzó la regla de confirmación de la red/proyecto; payment.rolled_back informa de una reversión. No entregues un pedido por eventos pending, débitos salientes ni eventos simulados.

| Invoice | Significado |
| --- | --- |
| pending | Esperando el pago |
| seen | Pago detectado, pendiente de confirmación |
| partial | Parte recibida; se rige por la política de pagos parciales del proyecto |
| paid | Pago aceptado |
| underpaid | Un pago insuficiente requiere una decisión |
| overpaid | Un pago excesivo requiere una decisión conforme a la política aplicable |
| late | Un pago tras la caducidad requiere una decisión |
| expired | Plazo de pago vencido |
| canceled | Factura cancelada; el registro sigue siendo consultable |

`needs_decision` aparece para underpaid, overpaid y late. Resuelve estos estados en Account. Una reorganización y reinclusión pueden producir nuevas transiciones y un nuevo `payment.revision`; confirmed no es una garantía incondicional contra futuros cambios.

## Flujo SSE

SSE sirve para integrar desde el servidor y mostrar datos en directo; no garantiza la entrega ni reproduce eventos perdidos. Usa un cliente HTTP de servidor con la cabecera Bearer. EventSource estándar del navegador no puede enviarla; no incluyas tu clave API en código del navegador ni en parámetros de URL.

Los mensajes usan event: payment y su propia estructura StreamEvent, no webhook v1 ni REST Event. Los comentarios empiezan con dos puntos; las señales de mantenimiento de conexión llegan aproximadamente cada 20 segundos. retry: 5000 es una indicación de reconexión. Tras desconectar, recupera el historial disponible de eventos de blockchain mediante events.

[Eventos de webhook](webhooks.md)

## Versiones de la API

Esta referencia describe `v1` en la versión `1.1.3 27`; actualizada el 2026-11-17. Antes de utilizar nuevas funciones, comprueba la versión desplegada mediante `GET /v1/health`. La versión de la documentación no confirma el despliegue.

| API pública | Contrato |
| --- | --- |
| `https://api.cryptanio.com` | `/v1` |

Utiliza `/v1` para integraciones estables. Una ruta sin versión selecciona el contrato estable actual del entorno; un `/vN` desconocido devuelve `404`. `X-API-Version` identifica el contrato; `X-Server-Version` y `health.version` identifican la versión del producto, no un contrato API distinto.

[Descargar OpenAPI 3.1](https://cryptanio.com/openapi.json)
