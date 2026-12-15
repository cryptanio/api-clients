# Redes y límites

[English](../limits.md) · [简体中文](../zh-CN/limits.md) · **Español** · [Português](../pt/limits.md) · [Deutsch](../de/limits.md) · [Français](../fr/limits.md) · [Русский](../ru/limits.md) · [한국어](../ko/limits.md) · [日本語](../ja/limits.md)

[Inicio](../../README.es.md) · [Inicio rápido](quick-start.md) · [Referencia de la API](api.md) · [Ejemplos](../../examples/README.es.md)

Utiliza chains en el host API seleccionado para su catálogo de redes, activos, capacidades y confirmaciones. Figurar en el catálogo general no garantiza que una red esté habilitada en ese entorno ni admita todas las operaciones. Comprueba las cuotas de servicio y el presupuesto en Account; los precios están en la página Precios.

La cuota REST autenticada es de 10 solicitudes/s sin servicio de pago y 50 con servicio de pago; la ráfaga es 20/100. Las claves Live comparten esta cuota. Sandbox tiene una cuota separada de 2 solicitudes/s con ráfaga 4. Un exceso devuelve 429 con Retry-After. Las cuotas del servicio y los límites API son distintos.

[Precios y cuotas de los servicios](https://cryptanio.com/es/pricing/)

[GET /v1/health Consultar el estado de la API](https://cryptanio.com/es/docs/reference/get-health/) [GET /v1/chains Listar redes](https://cryptanio.com/es/docs/reference/list-chains/)

[Sandbox](sandbox.md)

[Errores y reintentos seguros](errors.md)
