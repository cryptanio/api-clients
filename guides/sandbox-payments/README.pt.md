# Testar pagamentos antes e depois do vencimento da fatura

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todos os guias](../README.pt.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [Referência da API](../../docs/pt/api.md)

Veja como seu sistema de pedidos trata um pagamento no prazo e outro em atraso. Cada cenário usa uma fatura própria com valor fixo. A simulação não cria transações na blockchain.

## Execução local

Use o Node.js 18 ou posterior. Execute os dois comandos na raiz do repositório. A demonstração e os testes funcionam sem instalar pacotes, sem chave de API e sem conexão de rede.

```sh
node guides/sandbox-payments/main.mjs
node --test guides/sandbox-payments/main.test.mjs
```

A fatura `301` passa de `seen` para `paid`. A fatura `302` termina com `current_status: "late"` e `needs_decision: true`. Esses resultados são ilustrativos. No seu projeto, o resultado depende das regras para aceitar pagamentos atrasados.

## Como o código funciona

Depois de `createInvoice`, o código verifica o projeto, o ID da fatura e o campo `sandbox`. Em seguida, chama `simulate` com `payment.pending` e guarda o `transaction_id` recebido. Passe o mesmo ID em `payment.confirmed` para confirmar esse pagamento. Se omitir o ID, outro pagamento será iniciado.

Cada gravação usa um `Idempotency-Key` diferente, derivado do ID da execução, do cenário e da etapa. Uma nova tentativa pode retornar uma resposta salva com `replayed: true`. Ao final, `getInvoice` consulta o estado atual separadamente.

## Teste no Sandbox

Mantenha `CRYPTANIO_API_KEY` no servidor. O exemplo só aceita uma chave `ck_test_…` e verifica se `GET /v1/health` informa `sandbox_v1` antes de enviar a chave.

Conceda permissão de escrita e habilite `invoices` e `simulation`. Escolha um projeto de recebimentos com endereço de teste. Defina `CRYPTANIO_PROJECT_ID`, o código da rede `CRYPTANIO_CHAIN` (por exemplo, `ethereum`) e `CRYPTANIO_AMOUNT`. Informe o valor na moeda nativa da rede como texto, por exemplo `0.01`.

Antes de iniciar, salve esses valores e um `CRYPTANIO_RUN_ID` exclusivo. Use de 16 a 60 caracteres ASCII entre letras, dígitos, hífens e sublinhados. O comando cria a fatura e simula as duas etapas do pagamento.

```sh
node guides/sandbox-payments/main.mjs --sandbox
```

Para testar um pagamento em atraso, salve um novo ID de execução e rode `node guides/sandbox-payments/main.mjs --sandbox late`. O exemplo cria outra fatura e envia `action: "late"` sem definir horário ou tipo de evento. Confira `current_status`. Se `needs_decision` for `true`, analise a fatura no painel da conta.

**Nunca transfira fundos para um endereço de teste. As notificações do Sandbox podem chegar a destinatários reais.**

## Limites e solução de problemas

Se o tempo de espera se esgotar, repita o comando com os mesmos valores e o ID salvo. Um novo ID pode criar outra fatura. Para HTTP `409`, confira os parâmetros originais e a disponibilidade de endereços. Para `429`, aguarde o tempo indicado por `Retry-After`. O exemplo não libera pedidos. O Sandbox não inclui a página de pagamento interativa nem assinaturas.

[Autenticação](../../docs/pt/authentication.md) · [Sandbox](../../docs/pt/sandbox.md) · [Erros e novas tentativas](../../docs/pt/errors.md)

[Cryptanio Wiki · Por que o pedido continua como não pago após o envio de criptomoedas](https://cryptanio.com/pt/wiki/pedido-nao-pago-apos-envio-criptomoedas/)
