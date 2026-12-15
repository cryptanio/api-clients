# Referência da API · v1

[English](../api.md) · [简体中文](../zh-CN/api.md) · [Español](../es/api.md) · **Português** · [Deutsch](../de/api.md) · [Français](../fr/api.md) · [Русский](../ru/api.md) · [한국어](../ko/api.md) · [日本語](../ja/api.md)

[Início](../../README.pt.md) · [Início rápido](quick-start.md) · [Exemplos](../../examples/README.pt.md)

[Autenticação](authentication.md) · [Sandbox](sandbox.md) · [Erros e repetições seguras](errors.md) · [Redes e limites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

| HTTP | Node.js · TypeScript · PHP · Java · Bash | Python · Rust | Go | C# |
| --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/pt/docs/reference/create-watch/) | `createWatch` | `create_watch` | `CreateWatch` | `CreateWatchAsync` |
| [GET /v1/watches](https://cryptanio.com/pt/docs/reference/list-watches/) | `listWatches` | `list_watches` | `ListWatches` | `ListWatchesAsync` |
| [GET /v1/watches/{id}](https://cryptanio.com/pt/docs/reference/get-watch/) | `getWatch` | `get_watch` | `GetWatch` | `GetWatchAsync` |
| [DELETE /v1/watches/{id}](https://cryptanio.com/pt/docs/reference/delete-watch/) | `deleteWatch` | `delete_watch` | `DeleteWatch` | `DeleteWatchAsync` |
| [GET /v1/events](https://cryptanio.com/pt/docs/reference/list-events/) | `listEvents` | `list_events` | `ListEvents` | `ListEventsAsync` |
| [GET /v1/payments](https://cryptanio.com/pt/docs/reference/list-payments/) | `listPayments` | `list_payments` | `ListPayments` | `ListPaymentsAsync` |
| [POST /v1/invoices](https://cryptanio.com/pt/docs/reference/create-invoice/) | `createInvoice` | `create_invoice` | `CreateInvoice` | `CreateInvoiceAsync` |
| [GET /v1/invoices](https://cryptanio.com/pt/docs/reference/list-invoices/) | `listInvoices` | `list_invoices` | `ListInvoices` | `ListInvoicesAsync` |
| [GET /v1/invoices/{id}](https://cryptanio.com/pt/docs/reference/get-invoice/) | `getInvoice` | `get_invoice` | `GetInvoice` | `GetInvoiceAsync` |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/pt/docs/reference/cancel-invoice/) | `cancelInvoice` | `cancel_invoice` | `CancelInvoice` | `CancelInvoiceAsync` |
| [POST /v1/endpoints](https://cryptanio.com/pt/docs/reference/create-endpoint/) | `createEndpoint` | `create_endpoint` | `CreateEndpoint` | `CreateEndpointAsync` |
| [GET /v1/endpoints](https://cryptanio.com/pt/docs/reference/list-endpoints/) | `listEndpoints` | `list_endpoints` | `ListEndpoints` | `ListEndpointsAsync` |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/pt/docs/reference/delete-endpoint/) | `deleteEndpoint` | `delete_endpoint` | `DeleteEndpoint` | `DeleteEndpointAsync` |
| [GET /v1/stream](https://cryptanio.com/pt/docs/reference/stream-events/) | `streamEvents` | `stream_events` | `StreamEvents` | `StreamEventsAsync` |
| [GET /v1/health](https://cryptanio.com/pt/docs/reference/get-health/) | `getHealth` | `get_health` | `GetHealth` | `GetHealthAsync` |
| [GET /v1/chains](https://cryptanio.com/pt/docs/reference/list-chains/) | `listChains` | `list_chains` | `ListChains` | `ListChainsAsync` |
| [POST /v1/simulate](https://cryptanio.com/pt/docs/reference/simulate/) | `simulate` | `simulate` | `Simulate` | `SimulateAsync` |

## Monitorizações Monitoring

Uma monitorização pertence a um projeto Monitoring. O mesmo endereço pode existir em vários projetos com regras de direção e ativos independentes. Associe listas do livro de endereços e Address Sources no Account; esta API REST não disponibiliza os seus comandos de gestão.

Lista por ID descendente. Se houver `next_before`, passe-o como `before` no pedido seguinte mantendo projeto e filtros. `limit` tem predefinição 50, máximo 200. Guarde IDs como cadeias. Monitorizações removidas saem da lista ativa; o endereço permanece noutros projetos e no livro de endereços.

## Eventos e histórico

`/v1/events` devolve eventos disponíveis à chave entre serviços; `/v1/payments` limita-se a Payments. Filtre por project, address, chain, type, watch_id e tx_id. `before` é cursor ID, não data; não há filtro from/to. `next_before` permite obter a página seguinte.

O histórico de eventos detetados está disponível até 30 dias. Não é um arquivo de todas as mensagens entregues: não se garante a recuperação de notice e webhook.test por esta via. REST Event tem um esquema próprio, separado dos webhooks; podem ser adicionados campos em v1.

## Estados de pagamentos e faturas

O estado do pagamento na blockchain difere do estado da encomenda. payment.pending indica deteção antes de confirmações suficientes; payment.confirmed indica que foi atingida a regra de confirmação da rede/projeto; payment.rolled_back comunica uma reversão. Não satisfaça encomendas com pending, débitos de saída ou eventos simulados.

| Fatura | Significado |
| --- | --- |
| pending | A aguardar pagamento |
| seen | Pagamento detetado, a aguardar confirmação |
| partial | Parte recebida; sujeita à política de pagamentos parciais do projeto |
| paid | Pagamento aceite |
| underpaid | Pagamento insuficiente exige decisão |
| overpaid | Pagamento excessivo exige decisão segundo a política aplicável |
| late | Pagamento após o prazo exige decisão |
| expired | Prazo de pagamento terminado |
| canceled | Fatura cancelada; o registo continua consultável |

`needs_decision` está presente em underpaid, overpaid e late. Resolva no Account. Reorganização e reinclusão podem criar novas transições e novo `payment.revision`; confirmed não garante incondicionalmente ausência de alterações futuras.

## Fluxo SSE

SSE serve para integração no servidor e visualização em direto; não garante entrega nem repetição de eventos perdidos. Use cliente HTTP no servidor com cabeçalho Bearer. EventSource padrão do navegador não o envia; não coloque a chave API em código do navegador ou query string.

As mensagens usam event: payment e formato StreamEvent próprio, não webhook v1 ou REST Event. Comentários começam por dois pontos; heartbeats chegam a cada cerca de 20 segundos. retry: 5000 sugere reconexão. Após desligar, obtenha o histórico blockchain disponível através de events.

[Eventos webhook](webhooks.md)

## Versões da API

Esta referência descreve `v1` na versão `1.1.3 27`; atualizada em 2026-11-17. Antes de usar novas capacidades, verifique a versão implantada via `GET /v1/health`. A versão da documentação não confirma implantação.

| API pública | Contrato |
| --- | --- |
| `https://api.cryptanio.com` | `/v1` |

Use `/v1` para integrações estáveis. Um caminho sem versão escolhe o contrato estável atual do ambiente; `/vN` desconhecido devolve `404`. `X-API-Version` identifica o contrato; `X-Server-Version` e `health.version` a versão do produto, não um contrato API diferente.

[Transferir OpenAPI 3.1](https://cryptanio.com/openapi.json)
