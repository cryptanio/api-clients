# Redes e limites

[English](../limits.md) · [简体中文](../zh-CN/limits.md) · [Español](../es/limits.md) · **Português** · [Deutsch](../de/limits.md) · [Français](../fr/limits.md) · [Русский](../ru/limits.md) · [한국어](../ko/limits.md) · [日本語](../ja/limits.md)

[Início](../../README.pt.md) · [Início rápido](quick-start.md) · [Referência da API](api.md) · [Exemplos](../../examples/README.pt.md)

Use chains no host API selecionado para catálogo de redes, ativos, capacidades e confirmações. Constarem do catálogo geral não garante que uma rede esteja ativa nesse ambiente ou suporte todas as operações. Verifique quotas e orçamento no Account; preços na página Preços.

A cota REST autenticada é 10 solicitações/s sem serviço pago e 50 com serviço pago; a capacidade de pico é 20/100. Chaves Live compartilham essa cota. Sandbox tem cota separada de 2 solicitações/s com pico 4. O excesso retorna 429 com Retry-After. Cotas de serviço e limites API são restrições distintas.

[Preços e quotas dos serviços](https://cryptanio.com/pt/pricing/)

[GET /v1/health Consultar estado da API](https://cryptanio.com/pt/docs/reference/get-health/) [GET /v1/chains Listar redes](https://cryptanio.com/pt/docs/reference/list-chains/)

[Sandbox](sandbox.md)

[Erros e repetições seguras](errors.md)
