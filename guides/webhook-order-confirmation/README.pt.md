# Confirmar uma encomenda uma única vez com um webhook assinado

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guias](../README.pt.md) · [Código](server.mjs) · [Testes](server.test.mjs) · [Autenticação](../../docs/pt/authentication.md) · [Sandbox](../../docs/pt/sandbox.md) · [Webhooks](../../docs/pt/webhooks.md) · [Verificação da assinatura](../../examples/webhooks/webhook-node.mjs)

Uma loja recebe dois avisos do mesmo pagamento. O servidor verifica a assinatura, consulta a fatura e regista um único crédito de teste em SQLite. Só aceita uma encomenda configurada previamente no Sandbox. Não credita fundos reais nem inicia o envio da encomenda.

## Teste um pedido repetido e outro alterado

Execute estes comandos na raiz do repositório com Node.js 24 e o módulo integrado `node:sqlite`. Não precisa de pacotes nem de chaves. A demonstração funciona em memória. Os testes também verificam a receção de pedidos HTTP numa porta local.

```sh
node guides/webhook-order-confirmation/server.mjs
node --test guides/webhook-order-confirmation/server.test.mjs
```

Os resultados esperados são `200 credited`, `200 duplicate`, `401 invalid` e `Sandbox credits: 1`. Acrescentar um espaço ao corpo assinado basta para invalidar a assinatura.

## Ligue o Sandbox

1. Crie uma fatura de teste com uma `reference` única num projeto de recebimento de pagamentos. Guarde no servidor o projeto, o ID da fatura e a referência. Nunca recolha estes dados do URL de regresso do comprador.
2. Configure um webhook do Sandbox para esse projeto. Use um endereço HTTPS público na porta 443 e encaminhe `POST /webhook` para `127.0.0.1:8787` sem alterar o corpo ou os cabeçalhos da assinatura. Guarde o segredo apresentado no registo do webhook.
3. Preencha `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` e `CRYPTANIO_ORDER_REF` com os dados da encomenda guardada. Use de 1 a 80 caracteres, entre letras (A–Z, a–z), algarismos, hífen e sublinhado. Guarde em `CRYPTANIO_API_KEY` uma chave `ck_test_…` com acesso de leitura às faturas e em `CRYPTANIO_WEBHOOK_SECRET` o segredo do webhook.
4. Em `CRYPTANIO_ORDER_DB`, indique o caminho absoluto para um ficheiro SQLite dedicado num diretório privado com permissão de escrita fora do repositório.

```sh
node guides/webhook-order-confirmation/server.mjs --sandbox
```

Aguarde a mensagem `Listening`. Na sua conta, simule um pagamento confirmado para a fatura. Os destinatários configurados podem receber mensagens de teste reais. Repita a entrega e confirme que a tabela `sandbox_credits` continua com uma única linha. Mantenha o mesmo ficheiro ao reiniciar. Prima Ctrl+C para parar.

## O que o servidor verifica

A assinatura cobre a hora e os bytes originais do pedido. O servidor admite uma diferença de 300 segundos entre relógios e um corpo de até 64 KiB. Só consulta a API ao receber `payment.confirmed` relativo a uma transferência recebida para o projeto e a fatura previstos. A referência tem de coincidir com a guardada. A fatura deve ser do Sandbox, estar no estado `paid` e não exigir uma decisão.

Uma só operação grava o evento e o crédito. Os identificadores de evento, fatura e encomenda são únicos por projeto. Esta regra impede um segundo crédito mesmo que as notificações cheguem em simultâneo.

## Como interpretar a resposta

- `401` — verifique o segredo, o relógio e a integridade do corpo original. `413` significa que o corpo é demasiado grande.
- `204` — o servidor ignorou um evento fora deste cenário. `409` indica que a fatura não corresponde à encomenda.
- `200 review` — verifique a fatura manualmente. `503` indica uma falha da API ou da base de dados. Pode repetir a entrega.

Este exemplo trata apenas de confirmações. Antes de automatizar a entrega de encomendas, defina como reconciliar reversões e pagamentos parciais.

[Cryptanio Wiki · Como confirmar automaticamente o pagamento de um pedido por webhook](https://cryptanio.com/pt/wiki/confirmar-pagamento-de-pedido-por-webhook/)
