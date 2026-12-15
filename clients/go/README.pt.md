# Cryptanio · Go

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Início](../../README.pt.md) · [Início rápido](../../docs/pt/quick-start.md) · [Referência da API](../../docs/pt/api.md) · [Exemplos](../../examples/README.pt.md)

**Requisitos**  Go 1.22+

## Início rápido

Consulte `GET /v1/health` sem chave para verificar o estado da API e os recursos disponíveis sem criar dados.

## Execute na raiz do repositório

```sh
(cd clients/go && go run ./cmd/health)
```

[cmd/health/main.go](cmd/health/main.go)

## Integração no aplicativo

Copie `cryptanio.go` para a subpasta `cryptanio/` do módulo Go. Substitua `example.com/shop` pelo caminho do módulo.

[`cryptanio.go`](cryptanio.go)

## Consultar os eventos recentes

Defina `CRYPTANIO_API_KEY` e `CRYPTANIO_PROJECT_ID` no servidor. A chave precisa de acesso de leitura a `events` nesse projeto. O exemplo solicita até 25 eventos.

```go
package main

import (
    "context"
    "log"
    "os"
    "example.com/shop/cryptanio"
)

func main() {
    key, project := os.Getenv("CRYPTANIO_API_KEY"), os.Getenv("CRYPTANIO_PROJECT_ID")
    if key == "" || project == "" { log.Fatal("Set the API key and project ID") }
    api, err := cryptanio.New(key, "", 0)
    if err != nil { log.Fatal(err) }
    page, err := api.ListEvents(context.Background(), map[string]any{
        "project": project, "limit": 25,
    })
    if err != nil { log.Fatal(err) }
    _ = page
}
```

[Autenticação](../../docs/pt/authentication.md) · [Sandbox](../../docs/pt/sandbox.md) · [Erros e repetições seguras](../../docs/pt/errors.md) · [Redes e limites](../../docs/pt/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Referência da API · v1

| Go | HTTP |
| --- | --- |
| `CreateWatch` | [POST /v1/watches](https://cryptanio.com/pt/docs/reference/create-watch/) |
| `ListWatches` | [GET /v1/watches](https://cryptanio.com/pt/docs/reference/list-watches/) |
| `GetWatch` | [GET /v1/watches/{id}](https://cryptanio.com/pt/docs/reference/get-watch/) |
| `DeleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/pt/docs/reference/delete-watch/) |
| `ListEvents` | [GET /v1/events](https://cryptanio.com/pt/docs/reference/list-events/) |
| `ListPayments` | [GET /v1/payments](https://cryptanio.com/pt/docs/reference/list-payments/) |
| `CreateInvoice` | [POST /v1/invoices](https://cryptanio.com/pt/docs/reference/create-invoice/) |
| `ListInvoices` | [GET /v1/invoices](https://cryptanio.com/pt/docs/reference/list-invoices/) |
| `GetInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/pt/docs/reference/get-invoice/) |
| `CancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/pt/docs/reference/cancel-invoice/) |
| `CreateEndpoint` | [POST /v1/endpoints](https://cryptanio.com/pt/docs/reference/create-endpoint/) |
| `ListEndpoints` | [GET /v1/endpoints](https://cryptanio.com/pt/docs/reference/list-endpoints/) |
| `DeleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/pt/docs/reference/delete-endpoint/) |
| `StreamEvents` | [GET /v1/stream](https://cryptanio.com/pt/docs/reference/stream-events/) |
| `GetHealth` | [GET /v1/health](https://cryptanio.com/pt/docs/reference/get-health/) |
| `ListChains` | [GET /v1/chains](https://cryptanio.com/pt/docs/reference/list-chains/) |
| `Simulate` | [POST /v1/simulate](https://cryptanio.com/pt/docs/reference/simulate/) |

## Testes locais

Os testes usam um servidor HTTP local e dados fictícios. Não é preciso ter conta na Cryptanio nem chave de API.

```sh
bash tests/run.sh go
```

[Como contribuir](../../CONTRIBUTING.pt.md)
