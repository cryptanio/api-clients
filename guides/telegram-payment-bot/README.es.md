# Cómo probar un pago con factura desde un bot de Telegram

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guías](../README.es.md) · [Código](bot.mjs) · [Pruebas](bot.test.mjs) · [Autenticación](../../docs/es/authentication.md) · [Sandbox](../../docs/es/sandbox.md)

Un cliente pide una taza. El bot crea una factura de prueba por 0,01 ETH, simula una transferencia y consulta el estado de la factura. No envía direcciones de carteras, cobra dinero ni inicia el envío. Para vender bienes o servicios digitales dentro de Telegram, usa [Telegram Stars](https://core.telegram.org/bots/payments-stars).

## Prueba la conversación sin conexión

Ejecuta los comandos desde la raíz del repositorio con Node.js 24. No necesitas paquetes, cuenta ni credenciales. La demostración simula ambos servicios. Las pruebas también ejecutan el cliente de Node.js contra un servidor HTTP local.

```sh
node guides/telegram-payment-bot/bot.mjs
node --test guides/telegram-payment-bot/bot.test.mjs
```

Verás `pending` tras `/invoice` y `paid` tras `/simulate`. La conversación usa datos ficticios. No se envía ningún mensaje a Telegram.

## Crea una factura en Sandbox sin Telegram

Este paso modifica datos en Cryptanio. Los destinatarios configurados en Sandbox pueden recibir notificaciones reales. Añade una dirección de prueba de Ethereum a un proyecto de aceptación de pagos y configura las variables de entorno en el servidor.

- `CRYPTANIO_API_KEY` — clave `ck_test_…` de escritura con permisos para `invoices` y `simulation`.
- `CRYPTANIO_PROJECT_ID` — identificador del proyecto.
- `CRYPTANIO_ORDER_REF` — referencia única del pedido, por ejemplo `mug-42`. Usa de 1 a 80 caracteres entre letras (A–Z, a–z), dígitos, guiones y guiones bajos.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox
```

El programa comprueba que `sandbox_v1` está disponible, crea la factura y simula la confirmación si el pago sigue pendiente. Luego consulta el estado actualizado mediante la API. Comprueba el resultado en tu cuenta. Usa otra referencia para cada pedido nuevo.

## Habilita un solo chat privado

Este comando se conecta a Telegram y envía respuestas reales. Usa un bot de prueba dedicado, sin webhook de Telegram activo ni otro proceso que consulte sus mensajes. Guarda el token en `TELEGRAM_BOT_TOKEN` y tu identificador numérico de usuario en `TELEGRAM_USER_ID`. Evita que el token y la clave de la API aparezcan en chats y registros.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox --telegram
```

Envía `/start` y después `/invoice`, `/simulate` y `/status`. El bot utiliza [getUpdates](https://core.telegram.org/bots/api#getupdates) y comprueba tanto el remitente como el chat privado. Ignora los reenvíos, los grupos y los comandos anteriores al inicio del proceso. Para detenerlo, pulsa Ctrl+C.

## Si se pierde la respuesta

Reinicia el bot con el mismo proyecto, referencia y usuario autorizado. Envía `/invoice` para recuperar la factura. El bot calcula claves estables y distintas para la creación y la simulación. Cambiar la referencia puede crear otra factura. Si el proceso se detiene, revisa los permisos, los límites y las conexiones simultáneas de Telegram. El estado `review` requiere una revisión manual. El ejemplo admite un único pedido y rechaza claves Live.

[Cryptanio Wiki · Cómo aceptar pagos en criptomonedas en un bot de Telegram](https://cryptanio.com/es/wiki/aceptar-pagos-cripto-bot-telegram/)
