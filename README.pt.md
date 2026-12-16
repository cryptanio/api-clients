<img src="assets/mark.svg" width="64" alt="">

# Clientes da API da Cryptanio

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

**Ligue o seu servidor à [Cryptanio](https://cryptanio.com/pt/) para receber pagamentos em criptomoedas, emitir faturas e monitorizar endereços de carteiras.** Cada um dos nove clientes suporta as 17 operações da API REST pública v1, incluindo o fluxo de eventos e a simulação de pagamentos no Sandbox.

[Início rápido](docs/pt/quick-start.md) · [Referência da API](docs/pt/api.md) · [OpenAPI](openapi/openapi.json) · [Exemplos](examples/README.pt.md) · [Guias de integração](guides/README.pt.md) · [Documentação online](https://cryptanio.com/pt/docs.html)

## Primeiro pedido sem chave

Execute este comando na raiz do repositório com Python 3.10 ou posterior. Não precisa de instalar pacotes adicionais.

```sh
python3 clients/python/health.py
```

O cliente faz o pedido `GET /v1/health` e mostra o estado do serviço em JSON. Antes de simular um pagamento, confirme que `capabilities` inclui `sandbox_v1`.

## Escolha um cliente

O guia de cada linguagem mostra como configurar o cliente e consultar o estado do serviço.

| Cliente | Requisitos |
| --- | --- |
| [Python](clients/python/README.pt.md) | Python 3.10+ |
| [Node.js](clients/node/README.pt.md) | Node.js 18+ |
| [TypeScript](clients/typescript/README.pt.md) | Node.js 24.3+ |
| [PHP](clients/php/README.pt.md) | PHP 8.1+, cURL |
| [Go](clients/go/README.pt.md) | Go 1.22+ |
| [Rust](clients/rust/README.pt.md) | Rust 2021, Cargo, reqwest 0.12, serde_json 1 |
| [Java](clients/java/README.pt.md) | JDK 17+, Gson |
| [C#](clients/csharp/README.pt.md) | .NET 10 |
| [Bash](clients/bash/README.pt.md) | Bash 3.2+, curl 8.4+, jq 1.6+ |

## Guias de integração

Cada guia traz um exemplo que funciona sem credenciais e testes que você pode repetir no seu computador.

- [Como receber pagamentos em ETH com Python e Flask](guides/python-crypto-payments/README.pt.md)
- [Testar o pagamento de uma fatura com um bot do Telegram](guides/telegram-payment-bot/README.pt.md)
- [Confirmar uma encomenda uma única vez com um webhook assinado](guides/webhook-order-confirmation/README.pt.md)

**[Ver os 10 guias](guides/README.pt.md)**

## Testar um pagamento

1. Crie uma [chave de teste](docs/pt/authentication.md) com as permissões necessárias. Guarde-a no servidor. O endereço `https://api.cryptanio.com/v1` é comum a Live e Sandbox. As chaves `ck_test_…` selecionam o Sandbox e as chaves `ck_live_…` selecionam o Live.
2. No [Sandbox](docs/pt/sandbox.md), crie uma fatura com um método de pagamento predefinido. Simule um pagamento com `POST /v1/simulate` e consulte o estado da fatura. **Nunca envie fundos para um endereço de teste.**
3. Teste a [entrega de webhooks](docs/pt/webhooks.md). Verifique a assinatura com o corpo original do pedido e processe cada `event_id` apenas uma vez.

## Antes de receber pagamentos reais

- **Evite faturas duplicadas.** Guarde o corpo do pedido e a chave `Idempotency-Key` antes do envio. Se o tempo de espera se esgotar, repita o pedido com o mesmo corpo e a mesma chave.
- **Preserve os dados de pagamento.** Mantenha os montantes em cadeias de texto. Se a API devolver `payment_route`, apresente a etiqueta, o memo, o comentário ou a referência exatamente como aparece na resposta.
- **Confirme o pagamento no servidor.** Consulte o estado da fatura antes de entregar a encomenda. O cliente pode regressar da página de pagamento sem ter pago.

## Recursos de integração

[Erros e novas tentativas](docs/pt/errors.md) · [Limites](docs/pt/limits.md) · [Perguntas frequentes](docs/pt/faq.md) · [Guia de integração para IA](ai/integration.pt.md) · [MCP](https://cryptanio.com/pt/mcp/)

[Contribuições e testes](CONTRIBUTING.pt.md) · [Segurança](SECURITY.pt.md) · [Registo de alterações](CHANGELOG.pt.md) · [Apoio](https://cryptanio.com/pt/contact/)

© 2026 Cryptanio. A [licença MIT](LICENSE) abrange o código dos clientes, os exemplos e a documentação. A utilização da Cryptanio rege-se pelos [termos de serviço](https://cryptanio.com/pt/terms/).
