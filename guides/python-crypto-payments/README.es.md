# Cómo aceptar pagos en ETH con Python y Flask

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guías](../README.es.md) · [Referencia de la API](../../docs/es/api.md) · [Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md) · [Gestión de errores](../../docs/es/errors.md)

Crea una página para cobrar `0.01 ETH` por una entrada a un taller. Flask emite la factura, guarda su identificador en el servidor y comprueba si el pago corresponde al pedido. Puedes probar el proceso sin tener un monedero.

[app.py](app.py) · [checkout.html](templates/checkout.html) · [requirements.txt](requirements.txt) · [Python SDK](../../clients/python/README.es.md) · [Pruebas locales](test_app.py)

## Prueba el pago sin clave

Necesitas Python 3.10 o posterior. Ejecuta estos comandos en una terminal POSIX desde la raíz del repositorio. La primera instalación descarga Flask 3.1.3 y sus dependencias. Las pruebas y la demostración funcionan sin clave ni acceso a una API externa.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 guides/python-crypto-payments/test_app.py
CRYPTANIO_MODE=demo python3 guides/python-crypto-payments/app.py
```

Abre `http://127.0.0.1:5051/`. Pulsa **Create test invoice** y comprueba que aparezca `pending`. Pulsa **Simulate payment** y después **Check status**. El estado seguirá siendo `paid`. La simulación es local, sin transferencias ni entrega de pedidos.

## Cómo comprueba el servidor la factura

El formulario envía una acción y un token de protección contra solicitudes falsificadas. Flask fija el precio, el activo y la red. El proceso guarda en memoria un único pedido compartido por todas las pestañas y navegadores. Reinicia el servidor para repetir la demostración.

En Sandbox, antes de usar la clave, el servidor busca `sandbox_v1` en la respuesta de `GET /v1/health`. El SDK crea la factura con `POST /v1/invoices`. **Check status** consulta `GET /v1/invoices/{id}` con el identificador guardado. El navegador no puede cambiar el importe ni marcar el pedido como pagado.

`wei()` completa la parte decimal hasta 18 posiciones para convertir la cadena de ETH en un número entero de wei. `verify()` compara `asked` con el precio del pedido y `amount_raw` con el importe de la factura. Al actualizar, el importe debe coincidir con el asignado al crearla.

El servidor comprueba el identificador, el proyecto, la referencia del pedido, la red, el activo y `sandbox: true`. Solo acepta el estado `paid` si la cantidad recibida en `paid`, en unidades mínimas, coincide con `amount_raw`. Revisa por separado los pagos parciales, tardíos o en exceso. La comprobación también rechaza importes inferiores al precio y pagos marcados con `needs_decision`.

## Conecta el proyecto a Sandbox

Detén la demostración con `Ctrl+C`. Elige un proyecto de cobros en Sandbox con una dirección de prueba de Ethereum para ETH. Define estas variables de entorno solo en el servidor. Evita guardar credenciales en el código, las URL o el historial de la terminal.

- `CRYPTANIO_API_KEY` — Una clave `ck_test_…` con permiso para leer y crear facturas en el proyecto. Se rechazan las claves Live.
- `CRYPTANIO_PROJECT_ID` — El identificador del proyecto de Sandbox como cadena de texto.
- `CRYPTANIO_IDEMPOTENCY_KEY` — Una clave de operación exclusiva del pedido, de 16 a 80 letras ASCII, dígitos, guiones o guiones bajos. Guárdala junto con la solicitud antes del primer intento. Asigna una clave distinta a cada pedido nuevo.

Vuelve a iniciar el servidor con el modo Sandbox activado de forma explícita.

```sh
CRYPTANIO_MODE=sandbox python3 guides/python-crypto-payments/app.py
```

Pulsa **Create test invoice**. Busca la factura por su identificador en tu cuenta de Sandbox y simula un pago confirmado por el importe total de la factura. Regresa y pulsa **Check status**. La aplicación no muestra direcciones de pago. **No envíes fondos.** Los destinatarios configurados en Sandbox pueden recibir notificaciones reales.

## Si algo falla

Si el formulario devuelve `403` o `409`, vuelve a cargar la página. Si aparece `502` o `unverified`, revisa el proyecto, los permisos, la dirección de prueba y la factura en tu cuenta. Si se perdió la respuesta de creación, repite la misma solicitud con la clave original. Un tiempo de espera agotado deja el resultado sin confirmar.

Este servidor de desarrollo está diseñado para un solo pedido y debe ejecutarse en tu propio equipo. Una tienda necesita autenticar a los usuarios, guardar los pedidos de forma persistente y garantizar una sola entrega mediante una transacción atómica. Sandbox no acredita pagos reales.

[Cryptanio Wiki · Qué es una factura de pago](https://cryptanio.com/es/wiki/que-es-una-factura/)
