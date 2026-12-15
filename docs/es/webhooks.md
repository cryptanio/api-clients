# Eventos de webhook

[English](../webhooks.md) · [简体中文](../zh-CN/webhooks.md) · **Español** · [Português](../pt/webhooks.md) · [Deutsch](../de/webhooks.md) · [Français](../fr/webhooks.md) · [Русский](../ru/webhooks.md) · [한국어](../ko/webhooks.md) · [日本語](../ja/webhooks.md)

[Inicio](../../README.es.md) · [Inicio rápido](quick-start.md) · [Referencia de la API](api.md) · [Ejemplos](../../examples/README.es.md)

## Verificación de firmas

Verifica el HMAC sobre los bytes originales del cuerpo antes de analizar el JSON, incluidos espacios y saltos de línea. Comprobar la antigüedad limita la repetición, pero no sustituye la deduplicación persistente por event_id. Los ejemplos solo aceptan firmas hexadecimales de 64 caracteres y marcas de tiempo a menos de 300 segundos de la hora del servidor. Usa el secreto del destino de webhook concreto.

[Node.js](../../examples/webhooks/webhook-node.mjs) · [Go](../../examples/webhooks/webhook-go.go)

La entrega es al menos una vez: un evento puede llegar varias veces. Tras verificar la firma, elimina duplicados por `event_id` en tu integración. Guarda el procesamiento y el cambio de negocio en una única transacción de base de datos. Una clave tx_id/address/asset no sustituye a event_id: fusiona transiciones, direcciones y proyectos distintos.

Lee `event_type` y `event_id` del cuerpo firmado. Las cabeceras X-Event-Type/X-Event-Id no se incluyen en el HMAC; compáralas con el cuerpo si las utilizas. Ten en cuenta project_id, direction y payment.revision al actualizar un pago. No supongas un orden de entrega; ignora de forma segura los tipos desconocidos y consérvalos para diagnóstico.

| Familia | Cuerpo |
| --- | --- |
| payment.pending / confirmed / rolled_back | Pago entrante |
| debit.pending / confirmed / rolled_back | Pago saliente |
| contract.approval / owner_added / owner_removed / threshold_changed / permissions_changed | contract |
| contract.rolled_back | contract |
| asset.unexpected | contract; el activo no se acredita como pago aceptado |
| account.notice / account.notification / treasury.alarm / subscription.notice | notice.subject, notice.text |
| webhook.test | Evento de control sin pago |

`schema_version: v1` contiene payment, contract o notice según el tipo de evento; webhook.test no contiene ninguno. Los ID e importes son cadenas. amount_raw contiene unidades mínimas; amount es una representación decimal. Comprueba redes y activos mediante chains. Los esquemas completos de los objetos están disponibles en [OpenAPI](https://cryptanio.com/openapi.json).

| Cabecera | Significado |
| --- | --- |
| X-Timestamp | Segundos Unix en el momento de la firma |
| X-Signature | hex HMAC-SHA256(timestamp + '.' + raw body) |
| X-Event-Id / X-Event-Type | Comparar con el cuerpo firmado |
| X-Attempt | Número de intento a partir de 1 |

Devuelve `2xx` tras aceptar el evento de forma duradera. El tiempo de espera por intento es de 10 segundos. Los fallos de red, 408, 425, 429 y 5xx se reintentan durante un máximo de 24 horas, con esperas de 2 segundos a 15 minutos y variación aleatoria; se respeta Retry-After. No se siguen redirecciones. Otros 3xx/4xx finalizan la entrega; 410 retira el destino y su cola pendiente.

## Endpoints de webhook

Añade una URL HTTPS pública en el puerto 443 para un proyecto concreto. No se permiten credenciales en la URL, fragmentos, redirecciones ni destinos no públicos. Se permiten hasta 20 endpoints por cuenta. Cada uno tiene un secreto independiente, que se devuelve solo al crearlo; guárdalo en tu servidor.

[Sandbox](sandbox.md)
