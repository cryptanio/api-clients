# Cómo aceptar USDT en Ethereum con PHP

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guías](../README.es.md) · [Referencia de la API](../../docs/es/api.md) · [Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md) · [Gestión de errores](../../docs/es/errors.md)

Emite una factura por una impresión fotográfica de `12.50 USDT`. El ejemplo usa el token ERC-20 de Ethereum y muestra por qué el importe de la factura puede diferir ligeramente del precio del pedido y cómo comprueba PHP ambos valores.

[public/index.php](public/index.php) · [checkout.php](checkout.php) · [PHP SDK](../../clients/php/README.es.md) · [Pruebas locales](test_checkout.py)

## Prueba el pago sin clave

Necesitas PHP 8.1 o posterior con cURL y sesiones habilitadas. Las pruebas también usan la biblioteca estándar de Python 3.10 o posterior. Ejecuta los comandos desde la raíz del repositorio. Con `-t`, solo se sirve el directorio `public`. El SDK y el controlador quedan fuera de él. No necesitas una clave ni acceso a una API externa.

```sh
python3 guides/php-usdt-payments/test_checkout.py
CRYPTANIO_MODE=demo php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

Abre `http://127.0.0.1:8052/`. Pulsa **Create test invoice** y comprueba que aparezca `pending`. Pulsa **Simulate payment** y después **Check status**. El estado seguirá siendo `paid`. La simulación es local, sin transferencias ni entrega de pedidos.

## Cómo comprueba el servidor la factura

El formulario envía una acción y un token de protección contra solicitudes falsificadas. PHP guarda en la sesión los datos verificados de la factura. En la demostración, `asked` vale `12.5` y `amount` vale `12.500001`. Una diferencia de una unidad mínima permite distinguir dos facturas. Borra la cookie de sesión para repetir la prueba.

En Sandbox, antes de usar la clave, el servidor busca `sandbox_v1` en la respuesta de `GET /v1/health`. El SDK crea la factura con `POST /v1/invoices`. **Check status** consulta `GET /v1/invoices/{id}` con el identificador guardado. El navegador no puede cambiar el importe ni marcar el pedido como pagado.

`units()` completa la parte decimal hasta seis posiciones sin usar números de coma flotante. La factura de demostración corresponde a `12500001` unidades mínimas. `verifyInvoice()` compara `asked` con el precio, comprueba `amount_raw` y contrasta el importe con la factura original al actualizar. La precisión puede variar en otras redes.

El servidor comprueba el identificador, el proyecto, la referencia del pedido, la red, el activo y `sandbox: true`. Solo acepta el estado `paid` si la cantidad recibida en `paid`, en unidades mínimas, coincide con `amount_raw`. Revisa por separado los pagos parciales, tardíos o en exceso. La comprobación también rechaza importes inferiores al precio y pagos marcados con `needs_decision`.

## Conecta el proyecto a Sandbox

Detén la demostración con `Ctrl+C`. Elige un proyecto de cobros en Sandbox con una dirección de prueba de Ethereum para USDT. Define estas variables de entorno solo en el servidor. Evita guardar credenciales en el código, las URL o el historial de la terminal.

- `CRYPTANIO_API_KEY` — Una clave `ck_test_…` con permiso para leer y crear facturas en el proyecto. Se rechazan las claves Live.
- `CRYPTANIO_PROJECT_ID` — El identificador del proyecto de Sandbox como cadena de texto.
- `CRYPTANIO_IDEMPOTENCY_KEY` — Una clave de operación exclusiva del pedido, de 16 a 80 letras ASCII, dígitos, guiones o guiones bajos. Guárdala junto con la solicitud antes del primer intento. Asigna una clave distinta a cada pedido nuevo.

Vuelve a iniciar el servidor con el modo Sandbox activado de forma explícita.

```sh
CRYPTANIO_MODE=sandbox php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

Pulsa **Create test invoice**. Busca la factura por su identificador en tu cuenta de Sandbox y simula un pago confirmado por el importe total de la factura. Regresa y pulsa **Check status**. La aplicación no muestra direcciones de pago. **No envíes fondos.** Los destinatarios configurados en Sandbox pueden recibir notificaciones reales.

## Si algo falla

Si el formulario devuelve `403` o `409`, vuelve a cargar la página. Si aparece `502` o `unverified`, revisa el proyecto, los permisos, la dirección de prueba y la factura en tu cuenta. Si se perdió la respuesta de creación, repite la misma solicitud con la clave original. Un tiempo de espera agotado deja el resultado sin confirmar.

Este servidor de desarrollo está diseñado para un solo pedido y debe ejecutarse en tu propio equipo. Una tienda necesita autenticar a los usuarios, guardar los pedidos de forma persistente y garantizar una sola entrega mediante una transacción atómica. Sandbox no acredita pagos reales.

[Cryptanio Wiki · Cómo aceptar pagos en USDT en tu sitio web](https://cryptanio.com/es/wiki/aceptar-pagos-usdt-sitio-web/)
