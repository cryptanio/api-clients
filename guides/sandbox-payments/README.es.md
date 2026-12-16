# Probar pagos antes y después del vencimiento de una factura

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todas las guías](../README.es.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [Referencia de la API](../../docs/es/api.md)

Comprueba cómo gestiona tu sistema de pedidos un pago puntual y otro que llega fuera de plazo. Cada escenario utiliza una factura distinta de importe fijo. La simulación no genera transacciones en la cadena de bloques.

## Ejecución local

Usa Node.js 18 o posterior. Ejecuta ambos comandos desde la raíz del repositorio. La demostración y las pruebas funcionan sin instalar paquetes, sin clave de API y sin conexión.

```sh
node guides/sandbox-payments/main.mjs
node --test guides/sandbox-payments/main.test.mjs
```

La factura `301` pasa de `seen` a `paid`. La factura `302` termina con `current_status: "late"` y `needs_decision: true`. Son resultados de ejemplo. En tu proyecto se aplican las reglas de aceptación de pagos tardíos.

## Cómo funciona el código

Después de `createInvoice`, el código verifica el proyecto, el ID de la factura y el campo `sandbox`. Llama a `simulate` con `payment.pending` y guarda el `transaction_id` recibido. Usa el mismo ID en `payment.confirmed` para confirmar ese pago. Si lo omites, iniciarás otro.

Cada escritura tiene un `Idempotency-Key` distinto, derivado del ID de ejecución, el escenario y el paso. Al repetir la solicitud puedes recibir una respuesta guardada con `replayed: true`. Al final, `getInvoice` consulta el estado actual por separado.

## Prueba en Sandbox

Guarda `CRYPTANIO_API_KEY` en el servidor. El ejemplo solo acepta una clave `ck_test_…` y comprueba que `GET /v1/health` indique `sandbox_v1` antes de enviarla.

Concede permiso de escritura y habilita `invoices` y `simulation`. Elige un proyecto de cobros con una dirección de prueba. Define `CRYPTANIO_PROJECT_ID`, el código de red `CRYPTANIO_CHAIN` (por ejemplo, `ethereum`) y `CRYPTANIO_AMOUNT`. Indica el importe en la moneda nativa de la red como texto, por ejemplo `0.01`.

Guarda los valores y un `CRYPTANIO_RUN_ID` único antes de empezar. Usa entre 16 y 60 caracteres ASCII, con letras, dígitos, guiones o guiones bajos. El comando crea una factura y simula las dos etapas del pago.

```sh
node guides/sandbox-payments/main.mjs --sandbox
```

Para probar un pago tardío, guarda un nuevo ID de ejecución y ejecuta `node guides/sandbox-payments/main.mjs --sandbox late`. Se crea otra factura y se envía `action: "late"` sin especificar la hora ni el tipo de evento. Comprueba `current_status`. Si `needs_decision` vale `true`, revisa la factura en tu cuenta.

**Nunca transfieras fondos a una dirección de prueba. Las notificaciones de Sandbox pueden llegar a destinatarios reales.**

## Límites y resolución de problemas

Tras un tiempo de espera agotado, repite el mismo comando con los valores y el ID guardados. Un ID nuevo puede generar una segunda factura. Ante HTTP `409`, verifica los parámetros originales y la disponibilidad de direcciones. Ante `429`, espera el tiempo indicado en `Retry-After`. El ejemplo no entrega pedidos. Sandbox no admite la página de pago interactiva ni las suscripciones.

[Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md) · [Errores y reintentos](../../docs/es/errors.md)

[Cryptanio Wiki · Por qué un pedido sigue sin pagarse después de enviar criptomonedas](https://cryptanio.com/es/wiki/pedido-sin-pagar-tras-enviar-criptomonedas/)
