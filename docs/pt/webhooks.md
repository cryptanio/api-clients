# Eventos webhook

[English](../webhooks.md) · [简体中文](../zh-CN/webhooks.md) · [Español](../es/webhooks.md) · **Português** · [Deutsch](../de/webhooks.md) · [Français](../fr/webhooks.md) · [Русский](../ru/webhooks.md) · [한국어](../ko/webhooks.md) · [日本語](../ja/webhooks.md)

[Início](../../README.pt.md) · [Início rápido](quick-start.md) · [Referência da API](api.md) · [Exemplos](../../examples/README.pt.md)

## Verificar assinaturas

Verifique HMAC nos bytes originais do corpo antes de analisar JSON, incluindo espaços e quebras de linha. A verificação temporal limita repetição, mas não substitui deduplicação persistente de event_id. Exemplos aceitam apenas assinaturas hex de 64 caracteres e timestamps a 300 segundos da hora do servidor. Use o segredo do destino webhook específico.

[Node.js](../../examples/webhooks/webhook-node.mjs) · [Go](../../examples/webhooks/webhook-go.go)

A entrega ocorre pelo menos uma vez: um evento pode chegar várias vezes. Após verificar a assinatura, elimine duplicados por `event_id` na integração. Grave o processamento e a alteração de negócio numa única transação de base de dados. Uma chave tx_id/address/asset não substitui event_id: junta transições, direções e projetos diferentes.

Leia `event_type` e `event_id` do corpo assinado. Cabeçalhos X-Event-Type/X-Event-Id não estão no HMAC; compare-os com o corpo se os usar. Considere project_id, direction e payment.revision ao atualizar pagamentos. Não pressuponha ordem de entrega; ignore tipos desconhecidos com segurança e conserve-os para diagnóstico.

| Família | Corpo |
| --- | --- |
| payment.pending / confirmed / rolled_back | Pagamento recebido |
| debit.pending / confirmed / rolled_back | Pagamento de saída |
| contract.approval / owner_added / owner_removed / threshold_changed / permissions_changed | contract |
| contract.rolled_back | contract |
| asset.unexpected | contract; o ativo não é creditado como pagamento aceite |
| account.notice / account.notification / treasury.alarm / subscription.notice | notice.subject, notice.text |
| webhook.test | Evento de controlo sem pagamento |

`schema_version: v1` contém payment, contract ou notice conforme o tipo; webhook.test não contém nenhum. IDs e montantes são cadeias. amount_raw contém unidades mínimas; amount é representação decimal. Verifique redes e ativos via chains. Esquemas completos em [OpenAPI](https://cryptanio.com/openapi.json).

| Cabeçalho | Significado |
| --- | --- |
| X-Timestamp | Segundos Unix no momento da assinatura |
| X-Signature | hex HMAC-SHA256(timestamp + '.' + raw body) |
| X-Event-Id / X-Event-Type | Comparar com o corpo assinado |
| X-Attempt | Número da tentativa a partir de 1 |

Devolva `2xx` após aceitar duravelmente o evento. Tempo limite da tentativa: 10 segundos. Falhas de rede, 408, 425, 429 e 5xx repetem até 24 horas, com atrasos de 2 segundos a 15 minutos e variação aleatória; respeita Retry-After. Não segue redirecionamentos. Outros 3xx/4xx terminam a entrega; 410 desativa o destino e a sua fila pendente.

## Endpoints webhook

Adicione uma URL HTTPS pública na porta 443 para um projeto específico. Não são permitidos credenciais na URL, fragmentos, redirecionamentos ou destinos não públicos. São permitidos até 20 endpoints por conta. Cada um tem um segredo próprio, devolvido apenas na criação inicial; guarde-o no servidor.

[Sandbox](sandbox.md)
