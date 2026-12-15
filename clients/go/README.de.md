# Cryptanio · Go

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Startseite](../../README.de.md) · [Schnellstart](../../docs/de/quick-start.md) · [API-Referenz](../../docs/de/api.md) · [Beispiele](../../examples/README.de.md)

**Voraussetzungen**  Go 1.22+

## Schnellstart

Rufen Sie `GET /v1/health` ohne Schlüssel auf. Die Abfrage liest den Status und die verfügbaren Funktionen der API, ohne Daten anzulegen.

## Im Stammverzeichnis des Repositorys ausführen

```sh
(cd clients/go && go run ./cmd/health)
```

[cmd/health/main.go](cmd/health/main.go)

## In die Anwendung einbinden

Kopieren Sie `cryptanio.go` in das Unterverzeichnis `cryptanio/` Ihres Go-Moduls. Ersetzen Sie `example.com/shop` durch den Modulpfad.

[`cryptanio.go`](cryptanio.go)

## Aktuelle Ereignisse abrufen

Setzen Sie `CRYPTANIO_API_KEY` und `CRYPTANIO_PROJECT_ID` auf dem Server. Der Schlüssel braucht Lesezugriff auf `events` für dieses Projekt. Das Beispiel ruft bis zu 25 Ereignisse ab.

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

[Authentifizierung](../../docs/de/authentication.md) · [Sandbox](../../docs/de/sandbox.md) · [Fehler und sichere Wiederholungen](../../docs/de/errors.md) · [Netzwerke und Limits](../../docs/de/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API-Referenz · v1

| Go | HTTP |
| --- | --- |
| `CreateWatch` | [POST /v1/watches](https://cryptanio.com/de/docs/reference/create-watch/) |
| `ListWatches` | [GET /v1/watches](https://cryptanio.com/de/docs/reference/list-watches/) |
| `GetWatch` | [GET /v1/watches/{id}](https://cryptanio.com/de/docs/reference/get-watch/) |
| `DeleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/de/docs/reference/delete-watch/) |
| `ListEvents` | [GET /v1/events](https://cryptanio.com/de/docs/reference/list-events/) |
| `ListPayments` | [GET /v1/payments](https://cryptanio.com/de/docs/reference/list-payments/) |
| `CreateInvoice` | [POST /v1/invoices](https://cryptanio.com/de/docs/reference/create-invoice/) |
| `ListInvoices` | [GET /v1/invoices](https://cryptanio.com/de/docs/reference/list-invoices/) |
| `GetInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/de/docs/reference/get-invoice/) |
| `CancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/de/docs/reference/cancel-invoice/) |
| `CreateEndpoint` | [POST /v1/endpoints](https://cryptanio.com/de/docs/reference/create-endpoint/) |
| `ListEndpoints` | [GET /v1/endpoints](https://cryptanio.com/de/docs/reference/list-endpoints/) |
| `DeleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/de/docs/reference/delete-endpoint/) |
| `StreamEvents` | [GET /v1/stream](https://cryptanio.com/de/docs/reference/stream-events/) |
| `GetHealth` | [GET /v1/health](https://cryptanio.com/de/docs/reference/get-health/) |
| `ListChains` | [GET /v1/chains](https://cryptanio.com/de/docs/reference/list-chains/) |
| `Simulate` | [POST /v1/simulate](https://cryptanio.com/de/docs/reference/simulate/) |

## Lokale Tests

Die Tests verwenden einen lokalen HTTP-Server und fiktive Daten. Sie benötigen weder ein Cryptanio-Konto noch einen API-Schlüssel.

```sh
bash tests/run.sh go
```

[Mitwirken](../../CONTRIBUTING.de.md)
