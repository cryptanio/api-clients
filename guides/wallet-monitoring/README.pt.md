# Monitorar vários endereços de carteira no mesmo projeto

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todos os guias](../README.pt.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [Referência da API](../../docs/pt/api.md)

Crie um resumo das entradas recentes para o painel de operações. Cada linha mostra a última mudança em um endereço, inclusive o estorno de uma transferência já confirmada. O exemplo não calcula o saldo da carteira.

## Execução local

Use o Node.js 18 ou posterior. Execute os dois comandos na raiz do repositório. A demonstração e os testes funcionam sem instalar pacotes, sem chave de API e sem conexão de rede.

```sh
node guides/wallet-monitoring/main.mjs
node --test guides/wallet-monitoring/main.test.mjs
```

O monitoramento `102` registra duas mudanças. A mais recente é `payment.rolled_back`. O monitoramento `101` registra apenas um evento `payment.pending`.

## Como o código funciona

A função `report` chama `listWatches` e `listEvents` uma vez cada, com os mesmos filtros de projeto e rede. Ela organiza os monitoramentos ativos pelos IDs em formato de texto e associa os eventos por `watch_id`. Duas mudanças na mesma transferência contam separadamente. Cada `event_id` repetido conta uma única vez.

A API retorna os eventos mais recentes primeiro. O primeiro evento correspondente a cada endereço define `latest`. O exemplo ignora saídas e registros sem pagamento recebido. Endereços sem eventos correspondentes continuam visíveis com `changes: 0`.

## Teste no Sandbox

Mantenha `CRYPTANIO_API_KEY` no servidor. O exemplo só aceita uma chave `ck_test_…` e verifica se `GET /v1/health` informa `sandbox_v1` antes de enviar a chave.

Defina `CRYPTANIO_PROJECT_ID` com o ID do projeto de monitoramento e `CRYPTANIO_CHAIN` com o código da rede, por exemplo `ethereum`. Conceda acesso de leitura a `watches` e `events`. Adicione dois endereços de teste na conta e simule um pagamento para um deles. O comando a seguir apenas consulta dados.

```sh
node guides/wallet-monitoring/main.mjs --sandbox
```

Para adicionar um endereço pela API, habilite a escrita em `watches`, defina `CRYPTANIO_ADDRESS` e execute `node guides/wallet-monitoring/main.mjs --sandbox add` uma vez por endereço. Guarde o `watch_id` recebido. O exemplo usa a moeda nativa da rede. Se o tempo de espera se esgotar, confira a lista na conta antes de tentar de novo.

**Nunca transfira fundos para um endereço de teste. As notificações do Sandbox podem chegar a destinatários reais.**

## Limites e solução de problemas

O resumo inclui até 100 monitoramentos e os 50 eventos mais recentes do projeto e da rede escolhidos. Se `more_watches` ou `more_events` for `true`, passe o `next_before` da lista correspondente como `before` com os mesmos filtros para continuar. Se não houver resultados, confira a rede e o projeto. Em caso de HTTP `403`, verifique as duas permissões e o acesso ao projeto.

[Autenticação](../../docs/pt/authentication.md) · [Sandbox](../../docs/pt/sandbox.md) · [Erros e novas tentativas](../../docs/pt/errors.md)

[Cryptanio Wiki · Como acompanhar várias carteiras de criptomoedas em um só lugar](https://cryptanio.com/pt/wiki/acompanhar-varias-carteiras-cripto/)
