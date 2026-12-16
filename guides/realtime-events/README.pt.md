# Exibir eventos de pagamento em tempo real

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Todos os guias](../README.pt.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [Referência da API](../../docs/pt/api.md)

Conecte o servidor do seu painel a `GET /v1/stream` usando Server-Sent Events (SSE). O exemplo exibe apenas o ID e o tipo do evento. Mantenha a chave Bearer fora do código do navegador e das URLs.

## Execução local

Use o Node.js 18 ou posterior. Execute os dois comandos na raiz do repositório. A demonstração e os testes funcionam sem instalar pacotes, sem chave de API e sem conexão de rede.

```sh
node guides/realtime-events/main.mjs
node --test guides/realtime-events/main.test.mjs
```

A demonstração mostra `payment.pending` para o evento `201`, `payment.confirmed` para o `202` e, por fim, `{"received":2}`. Um caractere UTF-8 foi dividido de propósito entre dois blocos.

## Como o código funciona

`streamEvents()` retorna bytes. Um bloco pode conter parte de um caractere ou várias mensagens. A função `consume` mantém um único `TextDecoder`, reconhece as quebras LF, CR e CRLF e une as linhas `data:` com uma quebra de linha. Apenas uma linha em branco encerra o registro.

O código ignora os comentários enviados para manter a conexão ativa e lê o JSON das mensagens `event: payment`. Os dados seguem o formato `StreamEvent`. Use `event_type` para identificar a mudança, pois o objeto `payment` pode estar ausente.

## Teste no Sandbox

Mantenha `CRYPTANIO_API_KEY` no servidor. O exemplo só aceita uma chave `ck_test_…` e verifica se `GET /v1/health` informa `sandbox_v1` antes de enviar a chave.

Conceda à chave a permissão `stream` para o projeto de teste. Primeiro inicie a escuta e depois simule um pagamento nesse projeto pelo painel da conta.

```sh
node guides/realtime-events/main.mjs --sandbox
```

A escuta termina após três mensagens, 60 segundos ou Ctrl+C. Retornar `false` na função que recebe o evento também encerra a sessão. O código cancela a leitura e libera o fluxo. Uma contagem de zero significa que nenhum registro completo correspondente chegou durante a sessão.

**Nunca transfira fundos para um endereço de teste. As notificações do Sandbox podem chegar a destinatários reais.**

## Limites e solução de problemas

A leitura é interrompida se o JSON ou UTF-8 for inválido ou se a mensagem ultrapassar o limite de 65.536 caracteres do exemplo. Um registro incompleto no fim do fluxo é descartado. Em caso de HTTP `403`, verifique as permissões. O cliente não se reconecta sozinho. `retry: 5000` sugere aguardar cinco segundos. Não há reenvio por `Last-Event-ID`. Após uma interrupção, consulte o histórico disponível com `listEvents` e remova duplicatas por `event_id`. Confira a fatura separadamente antes de liberar o pedido.

[Autenticação](../../docs/pt/authentication.md) · [Sandbox](../../docs/pt/sandbox.md) · [Erros e novas tentativas](../../docs/pt/errors.md)

[Cryptanio Wiki · O que significam as confirmações de uma transação](https://cryptanio.com/pt/wiki/confirmacoes-de-transacao/)
