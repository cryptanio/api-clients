# Mostrar los eventos de pago en tiempo real

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todas las guías](../README.es.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [Referencia de la API](../../docs/es/api.md)

Conecta el servidor de tu panel a `GET /v1/stream` mediante Server-Sent Events (SSE). El ejemplo solo muestra el ID y el tipo de evento. Mantén la clave Bearer fuera del código del navegador y de las URL.

## Ejecución local

Usa Node.js 18 o posterior. Ejecuta ambos comandos desde la raíz del repositorio. La demostración y las pruebas funcionan sin instalar paquetes, sin clave de API y sin conexión.

```sh
node guides/realtime-events/main.mjs
node --test guides/realtime-events/main.test.mjs
```

La demostración muestra `payment.pending` para el evento `201`, `payment.confirmed` para el `202` y, por último, `{"received":2}`. Un carácter UTF-8 se divide a propósito entre dos fragmentos.

## Cómo funciona el código

`streamEvents()` devuelve bytes. Un fragmento puede contener parte de un carácter o varios mensajes. La función `consume` conserva un único `TextDecoder`, reconoce los saltos LF, CR y CRLF y une las líneas `data:` con un salto de línea. Solo una línea en blanco cierra el registro.

El analizador omite los comentarios de mantenimiento de la conexión y lee el JSON de los mensajes `event: payment`. Los datos tienen el formato `StreamEvent`. Consulta `event_type` para identificar el cambio, ya que puede faltar el objeto `payment`.

## Prueba en Sandbox

Guarda `CRYPTANIO_API_KEY` en el servidor. El ejemplo solo acepta una clave `ck_test_…` y comprueba que `GET /v1/health` indique `sandbox_v1` antes de enviarla.

Concede a la clave el permiso `stream` para tu proyecto de prueba. Primero inicia la escucha y luego simula un pago en ese proyecto desde tu cuenta.

```sh
node guides/realtime-events/main.mjs --sandbox
```

La escucha termina al recibir tres mensajes, al cabo de 60 segundos o al pulsar Ctrl+C. También puedes devolver `false` desde la función que procesa el evento. El código cancela la lectura y libera el flujo. Un contador a cero indica que no llegó ningún registro completo que cumpliera los requisitos durante la sesión.

**Nunca transfieras fondos a una dirección de prueba. Las notificaciones de Sandbox pueden llegar a destinatarios reales.**

## Límites y resolución de problemas

Un JSON o UTF-8 no válido o un mensaje de más de 65 536 caracteres detiene la lectura. El ejemplo descarta el último registro si queda incompleto. Ante HTTP `403`, revisa los permisos. No hay reconexión automática. `retry: 5000` sugiere esperar cinco segundos. El servidor no reproduce eventos mediante `Last-Event-ID`. Tras un corte, consulta el historial disponible con `listEvents` y elimina duplicados por `event_id`. Comprueba la factura por separado antes de entregar el pedido.

[Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md) · [Errores y reintentos](../../docs/es/errors.md)

[Cryptanio Wiki · Qué significan las confirmaciones de una transacción](https://cryptanio.com/es/wiki/confirmaciones-de-transaccion/)
