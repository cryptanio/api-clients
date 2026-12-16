# Testar o pagamento de uma fatura com um bot do Telegram

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guias](../README.pt.md) · [Código](bot.mjs) · [Testes](bot.test.mjs) · [Autenticação](../../docs/pt/authentication.md) · [Sandbox](../../docs/pt/sandbox.md)

Um cliente encomenda uma caneca. O bot emite uma fatura de teste de 0,01 ETH, simula uma transferência e consulta o estado da fatura. Não partilha endereços de carteiras, não recebe fundos e não envia a encomenda. Para vender bens ou serviços digitais no Telegram, utilize [Telegram Stars](https://core.telegram.org/bots/payments-stars).

## Experimente a conversa sem ligação à Internet

Execute os comandos na raiz do repositório com Node.js 24. Não precisa de pacotes, conta ou credenciais. A demonstração simula ambos os serviços. Os testes também exercitam o cliente Node.js com um servidor HTTP local.

```sh
node guides/telegram-payment-bot/bot.mjs
node --test guides/telegram-payment-bot/bot.test.mjs
```

Após `/invoice` verá `pending` e após `/simulate` verá `paid`. A conversa usa dados fictícios. Nenhuma mensagem é enviada para o Telegram.

## Crie uma fatura no Sandbox sem Telegram

Este passo grava dados na Cryptanio. Os destinatários configurados no Sandbox podem receber notificações reais. Adicione um endereço de teste de Ethereum a um projeto de recebimento de pagamentos e configure estas variáveis de ambiente no servidor.

- `CRYPTANIO_API_KEY` — chave `ck_test_…` com acesso de escrita e permissões `invoices` e `simulation`.
- `CRYPTANIO_PROJECT_ID` — identificador do projeto.
- `CRYPTANIO_ORDER_REF` — referência única da encomenda, por exemplo `mug-42`. Use de 1 a 80 caracteres, entre letras (A–Z, a–z), algarismos, hífen e sublinhado.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox
```

O programa verifica a disponibilidade de `sandbox_v1`, cria a fatura e simula a confirmação se o pagamento ainda estiver pendente. Em seguida, consulta novamente o estado pela API. Confira o resultado na sua conta. Use uma nova referência para cada encomenda.

## Ative uma única conversa privada

Este comando liga-se ao Telegram e envia respostas reais. Use um bot de teste dedicado sem webhook ativo no Telegram e sem outro processo a consultar as mensagens. Guarde o token em `TELEGRAM_BOT_TOKEN` e o seu identificador numérico de utilizador em `TELEGRAM_USER_ID`. Mantenha o token e a chave da API fora de conversas e registos.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox --telegram
```

Envie `/start`, seguido de `/invoice`, `/simulate` e `/status`. O bot usa [getUpdates](https://core.telegram.org/bots/api#getupdates) e verifica tanto o remetente como a conversa privada. Ignora mensagens reencaminhadas, grupos e comandos anteriores ao arranque. Prima Ctrl+C para parar.

## Se a resposta se perder

Reinicie com o mesmo projeto, referência e utilizador autorizado. Envie `/invoice` para recuperar a fatura. O bot calcula uma chave de operação estável para a criação e outra para a simulação. Mudar a referência pode gerar outra fatura. Se o processo parar, verifique as permissões, os limites e outras ligações ao Telegram. O estado `review` requer uma verificação manual. Este exemplo trata uma única encomenda e rejeita chaves Live.

[Cryptanio Wiki · Como receber pagamentos em criptomoedas em um bot do Telegram](https://cryptanio.com/pt/wiki/receber-pagamentos-cripto-bot-telegram/)
