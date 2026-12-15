# Supervisar varias direcciones de cartera en un proyecto

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todas las guías](../README.es.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [Referencia de la API](../../docs/es/api.md)

Crea un resumen de las entradas recientes para un panel de operaciones. Cada fila muestra el último cambio en una dirección, incluso si se revirtió una transferencia que ya se había confirmado. El ejemplo no calcula el saldo de la cartera.

## Ejecución local

Usa Node.js 18 o posterior. Ejecuta ambos comandos desde la raíz del repositorio. La demostración y las pruebas funcionan sin instalar paquetes, sin clave de API y sin conexión.

```sh
node guides/wallet-monitoring/main.mjs
node --test guides/wallet-monitoring/main.test.mjs
```

El seguimiento `102` registra dos cambios. El último es `payment.rolled_back`. El seguimiento `101` registra un único evento `payment.pending`.

## Cómo funciona el código

La función `report` llama una vez a `listWatches` y otra a `listEvents` con los mismos filtros de proyecto y red. Guarda los seguimientos activos de Monitorización por su ID de texto y los relaciona con los eventos mediante `watch_id`. Dos cambios de una misma transferencia cuentan por separado. Un `event_id` repetido cuenta una sola vez.

La API devuelve primero los eventos más recientes. El primer evento que coincide con cada dirección determina `latest`. Se omiten las salidas y los registros sin un pago entrante. Las direcciones sin coincidencias siguen visibles con `changes: 0`.

## Prueba en Sandbox

Guarda `CRYPTANIO_API_KEY` en el servidor. El ejemplo solo acepta una clave `ck_test_…` y comprueba que `GET /v1/health` indique `sandbox_v1` antes de enviarla.

Indica el ID del proyecto de monitorización en `CRYPTANIO_PROJECT_ID` y el código de red, por ejemplo `ethereum`, en `CRYPTANIO_CHAIN`. Concede permisos de lectura para `watches` y `events`. Añade dos direcciones de prueba en tu cuenta y simula un pago a una de ellas. Este comando solo consulta datos.

```sh
node guides/wallet-monitoring/main.mjs --sandbox
```

Para añadir una dirección mediante la API, habilita la escritura en `watches`, define `CRYPTANIO_ADDRESS` y ejecuta `node guides/wallet-monitoring/main.mjs --sandbox add` una vez por dirección. Guarda el `watch_id` que recibas. El ejemplo usa la moneda nativa de la red. Si la solicitud agota el tiempo de espera, revisa tu cuenta antes de repetirla.

**Nunca transfieras fondos a una dirección de prueba. Las notificaciones de Sandbox pueden llegar a destinatarios reales.**

## Límites y resolución de problemas

El resumen abarca hasta 100 seguimientos y los 50 eventos más recientes del proyecto y la red elegidos. Si `more_watches` o `more_events` vale `true`, pasa el `next_before` de esa lista como `before` con los mismos filtros para continuar. Si no hay resultados, verifica la red y el proyecto. Ante un error HTTP `403`, comprueba ambos permisos y el acceso al proyecto.

[Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md) · [Errores y reintentos](../../docs/es/errors.md)

[Cryptanio Wiki · Cómo supervisar varias billeteras de criptomonedas en un solo lugar](https://cryptanio.com/es/wiki/supervisar-varias-billeteras-cripto/)
