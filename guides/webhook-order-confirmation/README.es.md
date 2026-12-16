# Cómo confirmar un pedido una sola vez con un webhook firmado

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guías](../README.es.md) · [Código](server.mjs) · [Pruebas](server.test.mjs) · [Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md) · [Webhooks](../../docs/es/webhooks.md) · [Verificación de la firma](../../examples/webhooks/webhook-node.mjs)

Una tienda recibe dos avisos del mismo pago. El servidor verifica la firma, consulta la factura y registra un único abono de prueba en SQLite. Solo admite un pedido de Sandbox configurado previamente. No abona dinero real ni envía productos.

## Prueba una solicitud repetida y otra modificada

Ejecuta los comandos desde la raíz del repositorio con Node.js 24 y su módulo integrado `node:sqlite`. No necesitas paquetes ni claves. La demostración usa una base de datos en memoria. Las pruebas también comprueban la recepción de solicitudes HTTP en un puerto local.

```sh
node guides/webhook-order-confirmation/server.mjs
node --test guides/webhook-order-confirmation/server.test.mjs
```

Verás `200 credited`, `200 duplicate`, `401 invalid` y `Sandbox credits: 1`. Basta con añadir un espacio al cuerpo firmado para invalidar la firma.

## Conecta Sandbox

1. Crea una factura de prueba con una `reference` única en un proyecto de aceptación de pagos. Guarda en tu servidor el proyecto, el ID de la factura y la referencia. Nunca los obtengas de la URL de retorno del comprador.
2. Configura un webhook de Sandbox independiente para el proyecto. Usa una dirección HTTPS pública en el puerto 443 y reenvía `POST /webhook` a `127.0.0.1:8787` sin modificar el cuerpo ni las cabeceras de la firma. Guarda el secreto que aparece al registrar el webhook.
3. Asigna a `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` y `CRYPTANIO_ORDER_REF` los valores del pedido guardado. Usa de 1 a 80 caracteres entre letras (A–Z, a–z), dígitos, guiones y guiones bajos. Guarda en `CRYPTANIO_API_KEY` una clave `ck_test_…` que permita leer facturas y en `CRYPTANIO_WEBHOOK_SECRET` el secreto del webhook.
4. En `CRYPTANIO_ORDER_DB` indica una ruta absoluta a un archivo SQLite dedicado en un directorio privado con permisos de escritura fuera del repositorio.

```sh
node guides/webhook-order-confirmation/server.mjs --sandbox
```

Espera a que aparezca `Listening`. En tu cuenta, simula un pago confirmado para esa factura. Los destinatarios configurados pueden recibir mensajes de prueba reales. Repite la entrega y comprueba que `sandbox_credits` sigue teniendo una sola fila. Conserva el mismo archivo al reiniciar. Pulsa Ctrl+C para detener el servidor.

## Qué verifica el servidor

La firma cubre la marca de tiempo y los bytes originales. El servidor admite un desfase de hasta 300 segundos y cuerpos de hasta 64 KiB. Solo consulta la API si recibe `payment.confirmed` por una transferencia entrante para el proyecto y la factura previstos. La referencia debe coincidir con la guardada. La factura debe ser de Sandbox, tener el estado `paid` y no requerir una decisión.

Una sola inserción registra el evento y el abono. Las restricciones de unicidad por proyecto para el evento, la factura y el pedido impiden duplicar el abono incluso si los avisos llegan al mismo tiempo.

## Cómo interpretar la respuesta

- `401` — verifica el secreto, el reloj y la integridad del cuerpo original. `413` indica un cuerpo demasiado grande.
- `204` — el evento no corresponde a este caso. `409` indica que los datos de la factura no coinciden.
- `200 review` — revisa la factura manualmente. `503` indica un fallo de la API o de la base de datos. Puedes reintentar la entrega.

Este ejemplo solo procesa confirmaciones. Antes de automatizar la entrega de pedidos, añade un proceso de conciliación para reversiones y pagos parciales.

[Cryptanio Wiki · Cómo confirmar automáticamente el pago de un pedido mediante webhook](https://cryptanio.com/es/wiki/confirmar-pedidos-pago-cripto-webhook/)
