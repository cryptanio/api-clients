# Guías de integración

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Inicio](../README.es.md) · [Inicio rápido](../docs/es/quick-start.md) · [Ejemplos](../examples/README.es.md) · [Sandbox](../docs/es/sandbox.md)

Empieza con la demostración local de cada guía. Ejecuta los comandos desde la raíz del repositorio. Node.js 24 LTS no necesita paquetes adicionales. Las demostraciones usan datos locales y funcionan sin clave de API.

| Guía | Herramientas |
| --- | --- |
| [Cómo aceptar pagos en ETH con Python y Flask](python-crypto-payments/README.es.md) | Python 3.10+ · Flask 3.1.3 |
| [Cómo aceptar USDT en Ethereum con PHP](php-usdt-payments/README.es.md) | PHP 8.1+ · cURL · Python 3.10+ |
| [Cómo probar un pago con factura desde un bot de Telegram](telegram-payment-bot/README.es.md) | Node.js 24 |
| [Cómo confirmar un pedido una sola vez con un webhook firmado](webhook-order-confirmation/README.es.md) | Node.js 24 · SQLite |
| [Supervisar varias direcciones de cartera en un proyecto](wallet-monitoring/README.es.md) | Node.js 18+ |
| [Del carrito a la factura en USDT](shopping-cart/README.es.md) | Node.js 24 |
| [Crear una página de donaciones con Cryptanio Pay](crypto-donations/README.es.md) | Node.js 24 |
| [Cómo conceder 30 días de acceso por una factura pagada](subscription-access/README.es.md) | Node.js 24 · SQLite |
| [Mostrar los eventos de pago en tiempo real](realtime-events/README.es.md) | Node.js 18+ |
| [Probar pagos antes y después del vencimiento de una factura](sandbox-payments/README.es.md) | Node.js 18+ |

## Ejecutar los diez ejemplos y sus pruebas

Bash · Python 3.10+ · PHP 8.1+ · cURL · Node.js 24 LTS · [GitHub Actions](../.github/workflows/check.yml)

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 tests/docs.py
bash tests/guides.sh
```

**Guarda los secretos en el servidor. Nunca envíes fondos a una dirección de prueba. Las notificaciones de Sandbox pueden llegar a destinatarios reales.**
