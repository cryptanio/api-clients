# Guía de integración para asistentes de IA

[English](integration.md) · [简体中文](integration.zh-CN.md) · **Español** · [Português](integration.pt.md) · [Deutsch](integration.de.md) · [Français](integration.fr.md) · [Русский](integration.ru.md) · [한국어](integration.ko.md) · [日本語](integration.ja.md)

[Inicio](../README.es.md) · [Inicio rápido](../docs/es/quick-start.md) · [Referencia de la API](../docs/es/api.md) · [Ejemplos](../examples/README.es.md)

Sigue estas instrucciones para integrar Cryptanio en una aplicación de servidor.

Empieza con consultas de lectura. Pide permiso explícito antes de crear o modificar recursos. Nunca solicites una clave por chat.

[OpenAPI 3.1](../openapi/openapi.json) · [Docs](https://cryptanio.com/es/docs.md) · [llms.txt](https://cryptanio.com/docs/llms.txt) · [MCP](https://cryptanio.com/es/mcp/)

## Autenticación

Envía `Authorization: Bearer <API_KEY>` desde tu servidor. Crea una clave Live o Sandbox en [Account → API keys](https://account.cryptanio.com/api-keys), limitada a los proyectos y operaciones necesarios. Usa Sandbox para probar integraciones.

Live y Sandbox comparten URL base y contrato v1. Una clave de prueba selecciona datos de prueba aislados. La cabecera X-Cryptanio-Mode indica el modo. Comprueba primero sandbox_v1 en health.capabilities; la versión de la documentación no demuestra el despliegue.

## Facturas de Payments

Para crear facturas y simular pagos, repite el mismo cuerpo con la misma `Idempotency-Key`. En las demás escrituras, consulta primero el estado.

Para una factura interactiva, envía al comprador el `checkout_url` exacto de la creación. Los enlaces obtenidos después mediante consultas son de solo lectura.

Consulta la factura por API o mediante un webhook verificado. Comprueba los datos del pedido y del pago antes de entregarlo.

Muestra al comprador la red, el activo, la dirección, `amount` y el vencimiento devueltos. Si aparece `payment_route`, transmite su `kind` y su valor `value` exacto como cadena: destination_tag, memo, comment o reference es obligatorio para atribuir el pago a esta factura. El campo `reference` del pedido es independiente.

## Verificación de firmas

Verifica el HMAC sobre los bytes originales del cuerpo antes de analizar el JSON, incluidos espacios y saltos de línea. Comprobar la antigüedad limita la repetición, pero no sustituye la deduplicación persistente por event_id. Los ejemplos solo aceptan firmas hexadecimales de 64 caracteres y marcas de tiempo a menos de 300 segundos de la hora del servidor. Usa el secreto del destino de webhook concreto.

La entrega es al menos una vez: un evento puede llegar varias veces. Tras verificar la firma, elimina duplicados por `event_id` en tu integración. Guarda el procesamiento y el cambio de negocio en una única transacción de base de datos. Una clave tx_id/address/asset no sustituye a event_id: fusiona transiciones, direcciones y proyectos distintos.

[Autenticación](../docs/es/authentication.md) · [Sandbox](../docs/es/sandbox.md) · [Errores y reintentos seguros](../docs/es/errors.md) · [Redes y límites](../docs/es/limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
