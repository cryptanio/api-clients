# Cómo conceder 30 días de acceso por una factura pagada

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todas las guías](../README.es.md) · [access.mjs](access.mjs) · [access.test.mjs](access.test.mjs) · [Node.js SDK](../../clients/node/README.es.md) · [Sandbox](../../docs/es/sandbox.md)

Un lector paga 0,01 ETH por 30 días de acceso. Tu aplicación calcula la fecha de vencimiento a partir de las facturas pagadas. No hay cargos automáticos en la cartera. Pay y las suscripciones de Cryptanio no están disponibles en Sandbox.

## Ejecución local

Ejecuta los comandos desde la raíz del repositorio. Node.js 24 LTS no necesita paquetes adicionales. Las demostraciones usan datos locales y funcionan sin clave de API.

```sh
node guides/subscription-access/access.mjs
node --test guides/subscription-access/access.test.mjs
```

La primera consulta devuelve `granted` y la siguiente, `duplicate`. En el ejemplo, el pago del 1 de enero da acceso hasta el 31 de enero a las 12:00 UTC. SQLite registra cada factura una vez. Si el lector renueva antes de tiempo, se añaden 30 días al vencimiento actual. Si el acceso ya caducó, el nuevo periodo empieza al pagar.

## Prueba en Sandbox

Crea en Sandbox una factura de 0,01 ETH en Ethereum con una `reference` única para ese periodo. Simula un pago confirmado. Configura `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` y `CRYPTANIO_REFERENCE` con los datos del pedido guardado. En `CRYPTANIO_API_KEY` usa una clave `ck_test_` con permiso de lectura de `invoices`.

```sh
node guides/subscription-access/access.mjs --sandbox
```

El comando consulta la factura dos veces. Se requiere el estado `paid` sin decisiones pendientes y que el importe recibido `paid` coincida con `amount_raw`. Con `hold` no se amplía el acceso. Si hay un error, revisa el pedido, el importe y la hora UTC del servidor. El ejemplo guarda los datos en memoria. En tu aplicación usa una base de datos persistente y vincula el pedido a la cuenta en el servidor.

**Guarda los secretos en el servidor. Nunca envíes fondos a una dirección de prueba. Las notificaciones de Sandbox pueden llegar a destinatarios reales.**

[Cryptanio Wiki · Cómo aceptar pagos en criptomonedas por una suscripción](https://cryptanio.com/es/wiki/aceptar-pagos-suscripciones-criptomonedas/)
