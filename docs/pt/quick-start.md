# Início rápido

[English](../quick-start.md) · [简体中文](../zh-CN/quick-start.md) · [Español](../es/quick-start.md) · **Português** · [Deutsch](../de/quick-start.md) · [Français](../fr/quick-start.md) · [Русский](../ru/quick-start.md) · [한국어](../ko/quick-start.md) · [日本語](../ja/quick-start.md)

[Início](../../README.pt.md) · [Referência da API](api.md) · [Exemplos](../../examples/README.pt.md)

Consulte `GET /v1/health` sem chave para verificar o estado da API e os recursos disponíveis sem criar dados.

Escolha um comando. A primeira compilação pode baixar dependências. A versão e os recursos da resposta podem mudar.

## Execute na raiz do repositório

| Cliente | macOS / Linux |
| --- | --- |
| [Python](../../clients/python/README.pt.md) | `python3 clients/python/health.py` |
| [Node.js](../../clients/node/README.pt.md) | `node clients/node/health.mjs` |
| [TypeScript](../../clients/typescript/README.pt.md) | `node clients/typescript/health.mts` |
| [PHP](../../clients/php/README.pt.md) | `php clients/php/health.php` |
| [Go](../../clients/go/README.pt.md) | `(cd clients/go && go run ./cmd/health)` |
| [Rust](../../clients/rust/README.pt.md) | `cargo run --locked --manifest-path clients/rust/Cargo.toml --example health` |
| [Java](../../clients/java/README.pt.md) | `(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)` |
| [C#](../../clients/csharp/README.pt.md) | `dotnet run --project clients/csharp/Health.csproj` |
| [Bash](../../clients/bash/README.pt.md) | `bash clients/bash/cryptanio.sh getHealth` |

## Resposta esperada

```json
{
  "status": "ok",
  "version": "1.1.3 27",
  "capabilities": [
    "sandbox_v1"
  ]
}
```

## Começar

A API é para seu servidor. Configure serviços e pools de endereços Live no Account ou selecione Sandbox para testar a integração.

- Verifique sua conta. Para Live, ative o serviço necessário em [My services](https://account.cryptanio.com/finance/services); os testes Sandbox não exigem serviço pago.
- Crie uma [chave API](https://account.cryptanio.com/api-keys) com permissões mínimas e mantenha-a no servidor.
- Escolha a tarefa: [monitorizar um endereço](https://cryptanio.com/pt/docs.html#quickstart), [criar uma fatura](https://cryptanio.com/pt/docs.html#invoices) ou [receber eventos](https://cryptanio.com/pt/docs.html#webhooks).

Os exemplos usam o modo selecionado pela chave API. Escritas Live podem consumir cotas do serviço. As chaves nunca ficam nos exemplos; são lidas de variáveis de ambiente.

[Comece com Sandbox sem enviar criptomoedas](https://cryptanio.com/pt/docs.html#sandbox)

[Autenticação](authentication.md) · [Sandbox](sandbox.md) · [Erros e repetições seguras](errors.md) · [Redes e limites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
