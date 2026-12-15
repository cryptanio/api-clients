# Sandbox · v1

[English](../sandbox.md) · [简体中文](../zh-CN/sandbox.md) · **Español** · [Português](../pt/sandbox.md) · [Deutsch](../de/sandbox.md) · [Français](../fr/sandbox.md) · [Русский](../ru/sandbox.md) · [한국어](../ko/sandbox.md) · [日本語](../ja/sandbox.md)

[Inicio](../../README.es.md) · [Inicio rápido](quick-start.md) · [Referencia de la API](api.md) · [Ejemplos](../../examples/README.es.md)

Live y Sandbox comparten URL base y contrato v1. Una clave de prueba selecciona datos de prueba aislados. La cabecera X-Cryptanio-Mode indica el modo. Comprueba primero sandbox_v1 en health.capabilities; la versión de la documentación no demuestra el despliegue.

Sandbox permite probar direcciones, facturas, eventos, entregas, notificaciones y claves API sin contratar un servicio de pago ni transferir criptomonedas. Pay y las suscripciones no están incluidos en esta versión.

- Abre [Sandbox en Account](https://account.cryptanio.com/payments?environment=sandbox) y elige un proyecto. En el espacio de un servicio, el modo actual aparece en un botón a la derecha de la barra de proyectos. Ábrelo para elegir Live o Sandbox. En pantallas estrechas, proyectos y controles permanecen en una línea; desplaza los proyectos o abre su lista.
- En Direcciones, añade una dirección de prueba. En Facturas, crea una factura de prueba indicando la red y el importe.
- Antes de simular un pago, abre Notificaciones y añade un webhook independiente o activa explícitamente el correo electrónico o Telegram. Los destinatarios Live no se heredan. Los mensajes de prueba se envían a los destinos reales que selecciones.
- Selecciona Simular pago junto a una dirección o factura. En el mismo diálogo abierto, aplica Pago pendiente y después Confirmar pago para continuar esa transacción. Elige Nuevo pago para una transferencia adicional independiente. Después comprueba Eventos y Entregas.

Las 200 facturas al día son un presupuesto de creación, no un límite simultáneo. Para el mismo importe solicitado en una dirección, puede haber como máximo 20 facturas abiertas. El importe devuelto puede variar en unidades mínimas; usa el importe exacto de la respuesta. Cerrar una factura libera su lugar; otra dirección de prueba usa un grupo separado.

POST /v1/simulate requiere una clave de prueba con escritura, permiso simulation e Idempotency-Key. Indica exactamente invoice_id o watch_id. Omite transaction_id para un pago nuevo y conserva el ID devuelto para confirmar o revertir esa transacción. Un reintento conserva la clave y el cuerpo; la transición siguiente usa una clave nueva.

## Ejemplos

Usa una clave de prueba con acceso a facturas y permiso de simulación. Elige una red con una dirección de prueba en el proyecto. Se usa el activo nativo. Los avisos pueden llegar a los destinatarios reales configurados en Sandbox.

[Ejemplos](../../examples/README.es.md)

Usa amount_raw para un pago insuficiente, adicional o excesivo. Una transacción de prueba conserva importe y activo. expire y late solo afectan a la factura seleccionada. El vencimiento no crea evento ni webhook; un pago tardío sigue las reglas normales de aceptación, así que consulta invoice_status.

Los webhooks usan HTTPS y el formato habitual de firma con un secreto Sandbox separado. Los destinatarios se configuran explícitamente y nunca se heredan de Live. Email y Telegram de prueba están desactivados por defecto. El historial y los reenvíos permanecen en Sandbox. Reenviar un webhook no crea otro pago.

Sandbox no consume saldos ni cuotas Live y no solicita datos de blockchain o tipos de cambio. Límites por cuenta: 2 solicitudes/s con ráfaga 4, 100 direcciones activas, 200 facturas y 500 eventos por día UTC, 200 intentos físicos de envío por día UTC. Cada envío admite como máximo 3 intentos y vence tras 1 hora o en la siguiente medianoche UTC, lo que ocurra antes.

Las direcciones de demostración usan formatos normales. No envíes fondos reales a ellas. Sandbox no proporciona saldo de monedero, QR de pago ni enlace de pago mainnet.

El historial de facturas, eventos, envíos y escenarios de prueba se conserva 30 días y puede eliminarse en la siguiente operación Sandbox. Las direcciones activas permanecen hasta que las elimines.

Cada envío nuevo reserva los 3 intentos de la cuota diaria de 200. Se permiten como máximo 66 envíos nuevos por cuenta y día UTC, aunque el primer intento tenga éxito.

[Autenticación](authentication.md) · [Errores y reintentos seguros](errors.md) · [Redes y límites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
