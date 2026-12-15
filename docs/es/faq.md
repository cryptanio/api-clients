# Preguntas frecuentes

[English](../faq.md) · [简体中文](../zh-CN/faq.md) · **Español** · [Português](../pt/faq.md) · [Deutsch](../de/faq.md) · [Français](../fr/faq.md) · [Русский](../ru/faq.md) · [한국어](../ko/faq.md) · [日本語](../ja/faq.md)

[Inicio](../../README.es.md) · [Inicio rápido](quick-start.md) · [Referencia de la API](api.md) · [Ejemplos](../../examples/README.es.md)

## ¿Puedo probarlo sin cuenta?

El estado y las redes son públicos. Para simular un pago necesitas una clave de prueba.

## ¿Qué enlace de pago debo enviar?

Para una factura interactiva, envía al comprador el `checkout_url` exacto de la creación. Los enlaces obtenidos después mediante consultas son de solo lectura.

## ¿El regreso del comprador confirma el pago?

Consulta la factura por API o mediante un webhook verificado. Comprueba los datos del pedido y del pago antes de entregarlo.

## ¿Puedo repetir una petición que agotó el tiempo de espera?

Para crear facturas y simular pagos, repite el mismo cuerpo con la misma `Idempotency-Key`. En las demás escrituras, consulta primero el estado.

[Autenticación](authentication.md) · [Sandbox](sandbox.md) · [Errores y reintentos seguros](errors.md) · [Redes y límites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
