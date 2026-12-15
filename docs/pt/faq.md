# Perguntas frequentes

[English](../faq.md) · [简体中文](../zh-CN/faq.md) · [Español](../es/faq.md) · **Português** · [Deutsch](../de/faq.md) · [Français](../fr/faq.md) · [Русский](../ru/faq.md) · [한국어](../ko/faq.md) · [日本語](../ja/faq.md)

[Início](../../README.pt.md) · [Início rápido](quick-start.md) · [Referência da API](api.md) · [Exemplos](../../examples/README.pt.md)

## Posso testar sem conta?

O estado e as redes são públicos. Para simular pagamentos, use uma chave de teste.

## Qual link de pagamento devo enviar?

Em faturas interativas, envie ao comprador o `checkout_url` exato da criação. Links obtidos por consultas posteriores permitem apenas visualizar a fatura.

## O retorno do comprador confirma o pagamento?

Consulte a fatura pela API ou por um webhook verificado. Confira o pedido e o pagamento antes da entrega.

## Posso repetir uma solicitação após um tempo limite?

Ao criar faturas ou simular pagamentos, reenvie o mesmo corpo com a mesma `Idempotency-Key`. Nas demais gravações, consulte o estado primeiro.

[Autenticação](authentication.md) · [Sandbox](sandbox.md) · [Erros e repetições seguras](errors.md) · [Redes e limites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
