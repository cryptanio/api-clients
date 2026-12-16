# Do carrinho à fatura em USDT

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todos os guias](../README.pt.md) · [shop.mjs](shop.mjs) · [shop.test.mjs](shop.test.mjs) · [Node.js SDK](../../clients/node/README.pt.md) · [Sandbox](../../docs/pt/sandbox.md)

O cliente escolhe dois pôsteres de 12,95 USDT e um cartão de 2,05 USDT. O servidor aceita apenas os códigos e as quantidades, rejeita itens repetidos e calcula o total em centésimos de USDT com os preços do próprio catálogo.

## Execução local

Execute os comandos na raiz do repositório. O Node.js 24 LTS dispensa pacotes adicionais. As demonstrações usam dados locais e funcionam sem chave de API.

```sh
node guides/shopping-cart/shop.mjs
node --test guides/shopping-cart/shop.test.mjs
```

As duas linhas mostram o total de `27.95`. Mostre ao comprador o valor de `toSend`, aqui `27.950001`. A Cryptanio pode ajustar esse valor para distinguir faturas. Compare `asked` com o preço e `paid` com `amount_raw`. Só a segunda linha permite liberar o pedido. A demonstração não faz entregas.

## Teste no Sandbox

Salve o carrinho e uma chave única `CRYPTANIO_IDEMPOTENCY_KEY` com 16 a 80 letras ASCII, dígitos, hífens ou sublinhados. Defina `CRYPTANIO_PROJECT_ID` e `CRYPTANIO_API_KEY` com uma chave `ck_test_` que permita criar e ler `invoices`. Ative USDT na rede Ethereum no projeto de teste.

```sh
node guides/shopping-cart/shop.mjs --sandbox
```

O comando cria uma fatura de teste e consulta o estado atual. Simule o pagamento na sua conta. Se o tempo de espera acabar, repita a solicitação original com a mesma chave. Guarde o ID da fatura para consultas futuras. Ao alterar o carrinho, crie outro pedido com uma nova chave. Divergências ou `needs_decision` impedem a entrega automática.

**Mantenha as credenciais no servidor. Nunca envie fundos para um endereço de teste. As notificações do Sandbox podem chegar a destinatários reais.**

[Cryptanio Wiki · Como aceitar pagamentos em criptomoedas no seu site](https://cryptanio.com/pt/wiki/como-aceitar-criptomoedas-no-site/)
