# Del carrito a la factura en USDT

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todas las guías](../README.es.md) · [shop.mjs](shop.mjs) · [shop.test.mjs](shop.test.mjs) · [Node.js SDK](../../clients/node/README.es.md) · [Sandbox](../../docs/es/sandbox.md)

El cliente elige dos láminas de 12,95 USDT y una postal de 2,05 USDT. El servidor solo lee los códigos y las cantidades, rechaza las líneas repetidas y calcula el total en centésimas de USDT con los precios de su catálogo.

## Ejecución local

Ejecuta los comandos desde la raíz del repositorio. Node.js 24 LTS no necesita paquetes adicionales. Las demostraciones usan datos locales y funcionan sin clave de API.

```sh
node guides/shopping-cart/shop.mjs
node --test guides/shopping-cart/shop.test.mjs
```

Ambas filas suman `27.95`. Muestra al comprador el importe de `toSend`, aquí `27.950001`. Cryptanio puede ajustarlo para distinguir facturas. Compara `asked` con el precio y `paid` con `amount_raw`. Solo la segunda fila permite entregar el pedido. La demo no hace envíos.

## Prueba en Sandbox

Guarda la cesta y una clave única `CRYPTANIO_IDEMPOTENCY_KEY` de 16 a 80 letras ASCII, dígitos, guiones o guiones bajos. Configura `CRYPTANIO_PROJECT_ID` y `CRYPTANIO_API_KEY` con una clave `ck_test_` que permita crear y leer `invoices`. Activa USDT en Ethereum en el proyecto de prueba.

```sh
node guides/shopping-cart/shop.mjs --sandbox
```

El comando crea una factura de prueba y consulta su estado actual. Simula el pago en tu cuenta. Si se agota el tiempo de espera, repite la solicitud original con la misma clave. Guarda el ID de la factura para futuras consultas. Si cambia la cesta, crea otro pedido con otra clave. Ante cualquier discrepancia o `needs_decision`, se bloquea la entrega automática.

**Guarda los secretos en el servidor. Nunca envíes fondos a una dirección de prueba. Las notificaciones de Sandbox pueden llegar a destinatarios reales.**

[Cryptanio Wiki · Cómo aceptar pagos en criptomonedas en tu sitio web](https://cryptanio.com/es/wiki/aceptar-pagos-criptomonedas-sitio-web/)
