# Autenticación

[English](../authentication.md) · [简体中文](../zh-CN/authentication.md) · **Español** · [Português](../pt/authentication.md) · [Deutsch](../de/authentication.md) · [Français](../fr/authentication.md) · [Русский](../ru/authentication.md) · [한국어](../ko/authentication.md) · [日本語](../ja/authentication.md)

[Inicio](../../README.es.md) · [Inicio rápido](quick-start.md) · [Referencia de la API](api.md) · [Ejemplos](../../examples/README.es.md)

Envía `Authorization: Bearer <API_KEY>` desde tu servidor. Crea una clave Live o Sandbox en [Account → API keys](https://account.cryptanio.com/api-keys), limitada a los proyectos y operaciones necesarios. Usa Sandbox para probar integraciones.

Una clave puede permitir acceso de solo lectura, operaciones concretas, un proyecto o servicio y determinados rangos IP/CIDR. La caducidad, la pausa y la revocación también afectan al acceso. Para rotar una clave, crea su sustituta con las restricciones adecuadas, actualiza tu integración y revoca la anterior. Nunca incluyas claves en código del navegador, aplicaciones móviles ni URL.

| Ámbito | Finalidad |
| --- | --- |
| `watches` | Monitorización |
| `events` | Eventos y pagos |
| `invoices` | Facturas de Payments |
| `webhooks` | Endpoints de webhook |
| `stream` | SSE |
| `simulation` | Simular un pago Sandbox |

Las restricciones se aplican conjuntamente, no se sustituyen entre sí. `401` significa que la clave no fue aceptada; `403` puede indicar permisos insuficientes o una IP no permitida. Un recurso inaccesible puede devolver `404`. Consulta [errores y reintentos](https://cryptanio.com/es/docs.html#errors).

Elimina claves, secretos de webhooks, enlaces de compradores y datos de cuentas y transacciones de informes, registros y capturas. Revoca de inmediato cualquier clave expuesta.

[Seguridad](../../SECURITY.es.md)
