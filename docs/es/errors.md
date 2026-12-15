# Errores y reintentos seguros

[English](../errors.md) · [简体中文](../zh-CN/errors.md) · **Español** · [Português](../pt/errors.md) · [Deutsch](../de/errors.md) · [Français](../fr/errors.md) · [Русский](../ru/errors.md) · [한국어](../ko/errors.md) · [日本語](../ja/errors.md)

[Inicio](../../README.es.md) · [Inicio rápido](quick-start.md) · [Referencia de la API](api.md) · [Ejemplos](../../examples/README.es.md)

```json
{"error":{"code":"forbidden","message":"this API key is read-only"}}
```

Usa el estado HTTP y error.code para la lógica y message para diagnóstico. Las listas correctas tienen data; un objeto único se devuelve directamente. Health utiliza su propio esquema status/version, incluso en 503. No dependas del texto exacto de message.

| HTTP | Acción |
| --- | --- |
| 400 | Corrige el JSON, los formatos y los parámetros; no reintentes sin cambios |
| 401 | Comprueba la clave, su caducidad, pausa y revocación |
| 403 | Comprueba los ámbitos, lectura/escritura, proyecto, servicio, IP y verificación de la cuenta |
| 404 | Comprueba el ID, el modo de la clave y el acceso; las restricciones pueden ocultar el recurso |
| 402 | Límite de vigilancias de Monitoring; comprueba tu plan |
| 409 | Conflicto, servicio inactivo, pool ocupado o límite; revisa el código |
| 429 | Respeta Retry-After; reduce la tasa conjunta de solicitudes de la cuenta |
| 500 / 503 | Reintenta con espera progresiva limitada; crea facturas solo con la Idempotency-Key original |

Para crear facturas y simular pagos, repite el mismo cuerpo con la misma `Idempotency-Key`. En las demás escrituras, consulta primero el estado.

[Redes y límites](limits.md)
