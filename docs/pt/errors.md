# Erros e repetições seguras

[English](../errors.md) · [简体中文](../zh-CN/errors.md) · [Español](../es/errors.md) · **Português** · [Deutsch](../de/errors.md) · [Français](../fr/errors.md) · [Русский](../ru/errors.md) · [한국어](../ko/errors.md) · [日本語](../ja/errors.md)

[Início](../../README.pt.md) · [Início rápido](quick-start.md) · [Referência da API](api.md) · [Exemplos](../../examples/README.pt.md)

```json
{"error":{"code":"forbidden","message":"this API key is read-only"}}
```

Use estado HTTP e error.code na lógica, message para diagnóstico. Listas bem-sucedidas têm data; um objeto é devolvido diretamente. Health usa esquema status/version próprio, inclusive em 503. Não dependa da redação exata da mensagem.

| HTTP | Ação |
| --- | --- |
| 400 | Corrija JSON, formatos e parâmetros; não repita sem alterações |
| 401 | Verifique chave, validade, suspensão e revogação |
| 403 | Verifique âmbitos, leitura/escrita, projeto, serviço, IP e verificação da conta |
| 404 | Verifique ID, modo da chave e acesso; as restrições podem ocultar o recurso |
| 402 | Limite de monitorizações Monitoring; verifique o plano |
| 409 | Conflito, serviço inativo, conjunto ocupado ou limite; consulte code |
| 429 | Respeite Retry-After; reduza a taxa conjunta de pedidos da conta |
| 500 / 503 | Repita com espera progressiva limitada; criação de fatura apenas com a Idempotency-Key original |

Ao criar faturas ou simular pagamentos, reenvie o mesmo corpo com a mesma `Idempotency-Key`. Nas demais gravações, consulte o estado primeiro.

[Redes e limites](limits.md)
