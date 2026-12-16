# Crear una página de donaciones con Cryptanio Pay

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todas las guías](../README.es.md) · [page.mjs](page.mjs) · [page.test.mjs](page.test.mjs) · [template.html](template.html)

Un taller de impresión comunitario recauda fondos para papel y tinta. Adapta su página estática para presentar tu proyecto y explicar cómo utilizarás las donaciones.

## Ejecución local

Ejecuta los comandos desde la raíz del repositorio. Node.js 24 LTS no necesita paquetes adicionales. Las demostraciones usan datos locales y funcionan sin clave de API.

```sh
node guides/crypto-donations/page.mjs > preview.html
node --test guides/crypto-donations/page.test.mjs
```

Abre `preview.html` en tu equipo. El botón despliega una explicación sin abrir Pay. Cambia el título, el encabezado, el texto y `lang` en `template.html`. Conserva la marca `<!-- action -->`. Edita las etiquetas de los botones en `page.mjs` y vuelve a generar el archivo.

## Abrir una página de donaciones real

Pay no está disponible en Sandbox. Copia el enlace público de donaciones de tu cuenta en `CRYPTANIO_DONATION_URL`. Usa la dirección exacta `https://pay.cryptanio.com/d/<slug>` sin barra final, parámetros ni fragmentos. Nunca uses una clave de API ni el enlace privado de una factura.

```sh
node guides/crypto-donations/page.mjs --link > donate.html
```

Abre `donate.html` en tu equipo. El botón ahora lleva a la página pública de Pay. Comprueba que la dirección, el destinatario y los métodos de pago coincidan con la configuración de tu cuenta. No envíes fondos. El comando solo crea un archivo local y no publica la página.

[Cryptanio Wiki · Cómo recibir donaciones en criptomonedas directamente en tu cartera](https://cryptanio.com/es/wiki/recibir-donaciones-cripto-cartera/)
