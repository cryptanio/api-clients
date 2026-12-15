# Inicio rápido

[English](../quick-start.md) · [简体中文](../zh-CN/quick-start.md) · **Español** · [Português](../pt/quick-start.md) · [Deutsch](../de/quick-start.md) · [Français](../fr/quick-start.md) · [Русский](../ru/quick-start.md) · [한국어](../ko/quick-start.md) · [日本語](../ja/quick-start.md)

[Inicio](../../README.es.md) · [Referencia de la API](api.md) · [Ejemplos](../../examples/README.es.md)

Llama a `GET /v1/health` sin clave para consultar el estado y las funciones disponibles de la API sin crear datos.

Elige un solo comando. La primera compilación puede descargar dependencias. La versión y las funciones de la respuesta pueden variar.

## Ejecutar desde la raíz del repositorio

| Cliente | macOS / Linux |
| --- | --- |
| [Python](../../clients/python/README.es.md) | `python3 clients/python/health.py` |
| [Node.js](../../clients/node/README.es.md) | `node clients/node/health.mjs` |
| [TypeScript](../../clients/typescript/README.es.md) | `node clients/typescript/health.mts` |
| [PHP](../../clients/php/README.es.md) | `php clients/php/health.php` |
| [Go](../../clients/go/README.es.md) | `(cd clients/go && go run ./cmd/health)` |
| [Rust](../../clients/rust/README.es.md) | `cargo run --locked --manifest-path clients/rust/Cargo.toml --example health` |
| [Java](../../clients/java/README.es.md) | `(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)` |
| [C#](../../clients/csharp/README.es.md) | `dotnet run --project clients/csharp/Health.csproj` |
| [Bash](../../clients/bash/README.es.md) | `bash clients/bash/cryptanio.sh getHealth` |

## Respuesta esperada

```json
{
  "status": "ok",
  "version": "1.1.3 27",
  "capabilities": [
    "sandbox_v1"
  ]
}
```

## Comenzar

La API es para tu servidor. Configura servicios y grupos de direcciones Live en Account, o elige Sandbox para probar la integración.

- Verifica tu cuenta. Para Live, activa el servicio necesario en [My services](https://account.cryptanio.com/finance/services); las pruebas Sandbox no requieren un servicio de pago.
- Crea una [clave API](https://account.cryptanio.com/api-keys) con los permisos mínimos y guárdala en tu servidor.
- Elige tu tarea: [vigilar una dirección](https://cryptanio.com/es/docs.html#quickstart), [crear una factura](https://cryptanio.com/es/docs.html#invoices) o [recibir eventos](https://cryptanio.com/es/docs.html#webhooks).

Los ejemplos usan el modo elegido por tu clave API. Las escrituras Live pueden consumir cuotas del servicio. Las claves nunca se incluyen en los ejemplos; se leen de variables de entorno.

[Empieza con Sandbox sin enviar criptomonedas](https://cryptanio.com/es/docs.html#sandbox)

[Autenticación](authentication.md) · [Sandbox](sandbox.md) · [Errores y reintentos seguros](errors.md) · [Redes y límites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
