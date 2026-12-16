# Build a donation page with Cryptanio Pay

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[All guides](../README.md) · [page.mjs](page.mjs) · [page.test.mjs](page.test.mjs) · [template.html](template.html)

A community print studio is raising money for paper and ink. Adapt its static page to explain your own project and show donors what their contributions will fund.

## Run locally

Run commands from the repository root. Node.js 24 LTS needs no extra packages. The demos use local data and require no API key.

```sh
node guides/crypto-donations/page.mjs > preview.html
node --test guides/crypto-donations/page.test.mjs
```

Open `preview.html` locally. The button reveals a description without opening Pay. Change the title, heading, text and `lang` in `template.html`. Keep `<!-- action -->` intact. Edit the button labels in `page.mjs` and regenerate the file.

## Open a real donation page

Pay is unavailable in Sandbox. Copy your public donation link from Account into `CRYPTANIO_DONATION_URL`. Use the exact `https://pay.cryptanio.com/d/<slug>` link with no trailing slash, query or fragment. Never paste an API key or a private invoice link.

```sh
node guides/crypto-donations/page.mjs --link > donate.html
```

Open `donate.html` locally. The button now leads to the public Pay page. Check its address, recipient and enabled payment methods against your settings. Stop before sending funds. The command only writes a local file and does not publish the page.

[Cryptanio Wiki · How to accept cryptocurrency donations directly into your wallet](https://cryptanio.com/wiki/accept-crypto-donations-to-your-wallet/)
