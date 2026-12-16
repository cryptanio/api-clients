<img src="assets/mark.svg" width="64" alt="">

# Clientes de la API de Cryptanio

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

**Conecta tu servidor a [Cryptanio](https://cryptanio.com/es/) para aceptar pagos en criptomonedas, emitir facturas y supervisar direcciones de carteras.** Los nueve clientes admiten las 17 operaciones de la API REST pública v1, incluidas la recepción de eventos en tiempo real y la simulación de pagos en Sandbox.

[Inicio rápido](docs/es/quick-start.md) · [Referencia de la API](docs/es/api.md) · [OpenAPI](openapi/openapi.json) · [Ejemplos](examples/README.es.md) · [Guías de integración](guides/README.es.md) · [Documentación en línea](https://cryptanio.com/es/docs.html)

## Primera solicitud sin clave

Ejecuta este comando desde la raíz del repositorio con Python 3.10 o posterior. No necesitas instalar paquetes adicionales.

```sh
python3 clients/python/health.py
```

El cliente envía una solicitud `GET /v1/health` y muestra el estado del servicio en formato JSON. Antes de simular un pago, comprueba que `capabilities` incluya `sandbox_v1`.

## Elige un cliente

La guía de cada lenguaje explica cómo configurar el cliente y consultar el estado del servicio.

| Cliente | Requisitos |
| --- | --- |
| [Python](clients/python/README.es.md) | Python 3.10+ |
| [Node.js](clients/node/README.es.md) | Node.js 18+ |
| [TypeScript](clients/typescript/README.es.md) | Node.js 24.3+ |
| [PHP](clients/php/README.es.md) | PHP 8.1+, cURL |
| [Go](clients/go/README.es.md) | Go 1.22+ |
| [Rust](clients/rust/README.es.md) | Rust 2021, Cargo, reqwest 0.12, serde_json 1 |
| [Java](clients/java/README.es.md) | JDK 17+, Gson |
| [C#](clients/csharp/README.es.md) | .NET 10 |
| [Bash](clients/bash/README.es.md) | Bash 3.2+, curl 8.4+, jq 1.6+ |

## Guías de integración

Cada guía incluye un ejemplo que funciona sin credenciales y pruebas que puedes repetir en tu equipo.

- [Cómo aceptar pagos en ETH con Python y Flask](guides/python-crypto-payments/README.es.md)
- [Cómo probar un pago con factura desde un bot de Telegram](guides/telegram-payment-bot/README.es.md)
- [Cómo confirmar un pedido una sola vez con un webhook firmado](guides/webhook-order-confirmation/README.es.md)

**[Ver las 10 guías](guides/README.es.md)**

## Prueba un pago

1. Crea una [clave de prueba](docs/es/authentication.md) con los permisos necesarios. Guárdala en tu servidor. Live y Sandbox comparten la dirección `https://api.cryptanio.com/v1`. Las claves `ck_test_…` seleccionan Sandbox y las `ck_live_…` seleccionan Live.
2. Crea una factura en [Sandbox](docs/es/sandbox.md) con un método de pago fijo. Usa `POST /v1/simulate` para simular un pago y consulta el estado de la factura. **Nunca envíes fondos a una dirección de prueba.**
3. Comprueba la [entrega de webhooks](docs/es/webhooks.md). Verifica la firma a partir del cuerpo original de la solicitud y procesa cada `event_id` una sola vez.

## Antes de aceptar pagos reales

- **Evita facturas duplicadas.** Guarda el cuerpo de la solicitud y la clave `Idempotency-Key` antes de enviarla. Si se agota el tiempo de espera, repite la solicitud con el mismo cuerpo y la misma clave.
- **Conserva los datos de pago.** Usa cadenas de texto para los importes. Si la API devuelve `payment_route`, muestra la etiqueta, el memo, el comentario o la referencia tal como aparece en la respuesta.
- **Confirma el pago en el servidor.** Consulta el estado de la factura antes de entregar el pedido. El comprador puede volver de la página de pago sin haber pagado.

## Recursos de integración

[Errores y reintentos](docs/es/errors.md) · [Límites](docs/es/limits.md) · [Preguntas frecuentes](docs/es/faq.md) · [Guía de integración para IA](ai/integration.es.md) · [MCP](https://cryptanio.com/es/mcp/)

[Contribuciones y pruebas](CONTRIBUTING.es.md) · [Seguridad](SECURITY.es.md) · [Registro de cambios](CHANGELOG.es.md) · [Soporte](https://cryptanio.com/es/contact/)

© 2026 Cryptanio. La [licencia MIT](LICENSE) se aplica al código de los clientes, los ejemplos y la documentación. El uso de Cryptanio se rige por los [términos del servicio](https://cryptanio.com/es/terms/).
