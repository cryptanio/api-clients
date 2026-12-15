# Autenticação

[English](../authentication.md) · [简体中文](../zh-CN/authentication.md) · [Español](../es/authentication.md) · **Português** · [Deutsch](../de/authentication.md) · [Français](../fr/authentication.md) · [Русский](../ru/authentication.md) · [한국어](../ko/authentication.md) · [日本語](../ja/authentication.md)

[Início](../../README.pt.md) · [Início rápido](quick-start.md) · [Referência da API](api.md) · [Exemplos](../../examples/README.pt.md)

Envie `Authorization: Bearer <API_KEY>` a partir do servidor. Crie uma chave Live ou Sandbox em [Account → API keys](https://account.cryptanio.com/api-keys), limitada aos projetos e operações necessários. Use Sandbox para testar integrações.

Uma chave pode permitir apenas leitura, operações selecionadas, um projeto ou serviço e intervalos IP/CIDR específicos. A validade, suspensão e revogação também afetam o acesso. Para rodar a chave, crie uma substituta com restrições adequadas, altere a integração e revogue a antiga. Nunca incorpore chaves em código do navegador, aplicações móveis ou URLs.

| Âmbito | Finalidade |
| --- | --- |
| `watches` | Monitorização |
| `events` | Eventos e pagamentos |
| `invoices` | Faturas Payments |
| `webhooks` | Endpoints webhook |
| `stream` | SSE |
| `simulation` | Simular pagamento Sandbox |

Restrições aplicam-se em conjunto, não em substituição. `401` indica chave não aceite; `403` pode indicar permissões insuficientes ou IP não permitido. Um recurso inacessível pode devolver `404`. Consulte [erros e repetições](https://cryptanio.com/pt/docs.html#errors).

Remova chaves, segredos de webhooks, links de compradores e dados de contas e transações de relatórios, logs e capturas de tela. Revogue imediatamente qualquer chave exposta.

[Segurança](../../SECURITY.pt.md)
