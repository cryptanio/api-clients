# Criar uma página de doações com o Cryptanio Pay

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todos os guias](../README.pt.md) · [page.mjs](page.mjs) · [page.test.mjs](page.test.mjs) · [template.html](template.html)

Um ateliê comunitário de impressão arrecada dinheiro para comprar papel e tinta. Adapte a página estática para apresentar seu projeto e explicar como as doações serão usadas.

## Execução local

Execute os comandos na raiz do repositório. O Node.js 24 LTS dispensa pacotes adicionais. As demonstrações usam dados locais e funcionam sem chave de API.

```sh
node guides/crypto-donations/page.mjs > preview.html
node --test guides/crypto-donations/page.test.mjs
```

Abra `preview.html` no seu computador. O botão mostra uma explicação sem abrir o Pay. Altere o título, o cabeçalho, o texto e `lang` em `template.html`. Preserve o marcador `<!-- action -->`. Edite os textos dos botões em `page.mjs` e gere o arquivo novamente.

## Abrir uma página real de doações

O Pay não está disponível no Sandbox. Copie o link público de doações da sua conta para `CRYPTANIO_DONATION_URL`. Use o endereço exato `https://pay.cryptanio.com/d/<slug>` sem barra final, parâmetros ou fragmentos. Nunca use uma chave de API ou o link privado de uma fatura.

```sh
node guides/crypto-donations/page.mjs --link > donate.html
```

Abra `donate.html` localmente. O botão agora leva à página pública do Pay. Compare o endereço, o destinatário e as formas de pagamento com as configurações da conta. Não envie fundos. O comando apenas cria um arquivo local e não publica a página.

[Cryptanio Wiki · Como receber doações em criptomoedas diretamente na sua carteira](https://cryptanio.com/pt/wiki/receber-doacoes-cripto-direto-na-carteira/)
