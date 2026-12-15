# Guia de integração para assistentes de IA

[English](integration.md) · [简体中文](integration.zh-CN.md) · [Español](integration.es.md) · **Português** · [Deutsch](integration.de.md) · [Français](integration.fr.md) · [Русский](integration.ru.md) · [한국어](integration.ko.md) · [日本語](integration.ja.md)

[Início](../README.pt.md) · [Início rápido](../docs/pt/quick-start.md) · [Referência da API](../docs/pt/api.md) · [Exemplos](../examples/README.pt.md)

Siga estas instruções para integrar a Cryptanio a um aplicativo de servidor.

Comece com consultas de leitura. Peça permissão explícita antes de criar ou alterar recursos. Nunca solicite uma chave pelo chat.

[OpenAPI 3.1](../openapi/openapi.json) · [Docs](https://cryptanio.com/pt/docs.md) · [llms.txt](https://cryptanio.com/docs/llms.txt) · [MCP](https://cryptanio.com/pt/mcp/)

## Autenticação

Envie `Authorization: Bearer <API_KEY>` a partir do servidor. Crie uma chave Live ou Sandbox em [Account → API keys](https://account.cryptanio.com/api-keys), limitada aos projetos e operações necessários. Use Sandbox para testar integrações.

Live e Sandbox compartilham a URL base da API e o contrato v1. Uma chave de teste seleciona dados de teste isolados. O cabeçalho X-Cryptanio-Mode informa o modo. Confira primeiro sandbox_v1 em health.capabilities; a versão da documentação não comprova a implantação.

## Faturas Payments

Ao criar faturas ou simular pagamentos, reenvie o mesmo corpo com a mesma `Idempotency-Key`. Nas demais gravações, consulte o estado primeiro.

Em faturas interativas, envie ao comprador o `checkout_url` exato da criação. Links obtidos por consultas posteriores permitem apenas visualizar a fatura.

Consulte a fatura pela API ou por um webhook verificado. Confira o pedido e o pagamento antes da entrega.

Mostre ao comprador a rede, o ativo, o endereço, `amount` e o prazo retornados. Quando houver `payment_route`, envie seu `kind` e o valor exato de `value` como string: destination_tag, memo, comment ou reference é obrigatório para atribuir o pagamento a esta fatura. O campo `reference` do pedido é separado.

## Verificar assinaturas

Verifique HMAC nos bytes originais do corpo antes de analisar JSON, incluindo espaços e quebras de linha. A verificação temporal limita repetição, mas não substitui deduplicação persistente de event_id. Exemplos aceitam apenas assinaturas hex de 64 caracteres e timestamps a 300 segundos da hora do servidor. Use o segredo do destino webhook específico.

A entrega ocorre pelo menos uma vez: um evento pode chegar várias vezes. Após verificar a assinatura, elimine duplicados por `event_id` na integração. Grave o processamento e a alteração de negócio numa única transação de base de dados. Uma chave tx_id/address/asset não substitui event_id: junta transições, direções e projetos diferentes.

[Autenticação](../docs/pt/authentication.md) · [Sandbox](../docs/pt/sandbox.md) · [Erros e repetições seguras](../docs/pt/errors.md) · [Redes e limites](../docs/pt/limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
