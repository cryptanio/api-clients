# Cryptanio · Go

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Accueil](../../README.fr.md) · [Démarrage rapide](../../docs/fr/quick-start.md) · [Référence de l’API](../../docs/fr/api.md) · [Exemples](../../examples/README.fr.md)

**Prérequis**  Go 1.22+

## Démarrage rapide

Appelez `GET /v1/health` sans clé pour consulter l’état de l’API et les fonctionnalités disponibles sans créer de données.

## À exécuter à la racine du dépôt

```sh
(cd clients/go && go run ./cmd/health)
```

[cmd/health/main.go](cmd/health/main.go)

## Intégration dans votre application

Copiez `cryptanio.go` dans le sous-dossier `cryptanio/` de votre module Go. Remplacez `example.com/shop` par le chemin du module.

[`cryptanio.go`](cryptanio.go)

## Consulter les derniers événements

Définissez `CRYPTANIO_API_KEY` et `CRYPTANIO_PROJECT_ID` sur le serveur. La clé doit permettre de lire les `events` du projet. L’exemple demande jusqu’à 25 événements.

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

[Authentification](../../docs/fr/authentication.md) · [Sandbox](../../docs/fr/sandbox.md) · [Erreurs et nouvelles tentatives sûres](../../docs/fr/errors.md) · [Réseaux et limites](../../docs/fr/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Référence de l’API · v1

| Go | HTTP |
| --- | --- |
| `CreateWatch` | [POST /v1/watches](https://cryptanio.com/fr/docs/reference/create-watch/) |
| `ListWatches` | [GET /v1/watches](https://cryptanio.com/fr/docs/reference/list-watches/) |
| `GetWatch` | [GET /v1/watches/{id}](https://cryptanio.com/fr/docs/reference/get-watch/) |
| `DeleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/fr/docs/reference/delete-watch/) |
| `ListEvents` | [GET /v1/events](https://cryptanio.com/fr/docs/reference/list-events/) |
| `ListPayments` | [GET /v1/payments](https://cryptanio.com/fr/docs/reference/list-payments/) |
| `CreateInvoice` | [POST /v1/invoices](https://cryptanio.com/fr/docs/reference/create-invoice/) |
| `ListInvoices` | [GET /v1/invoices](https://cryptanio.com/fr/docs/reference/list-invoices/) |
| `GetInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/fr/docs/reference/get-invoice/) |
| `CancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/fr/docs/reference/cancel-invoice/) |
| `CreateEndpoint` | [POST /v1/endpoints](https://cryptanio.com/fr/docs/reference/create-endpoint/) |
| `ListEndpoints` | [GET /v1/endpoints](https://cryptanio.com/fr/docs/reference/list-endpoints/) |
| `DeleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/fr/docs/reference/delete-endpoint/) |
| `StreamEvents` | [GET /v1/stream](https://cryptanio.com/fr/docs/reference/stream-events/) |
| `GetHealth` | [GET /v1/health](https://cryptanio.com/fr/docs/reference/get-health/) |
| `ListChains` | [GET /v1/chains](https://cryptanio.com/fr/docs/reference/list-chains/) |
| `Simulate` | [POST /v1/simulate](https://cryptanio.com/fr/docs/reference/simulate/) |

## Tests locaux

Les tests utilisent un serveur HTTP local et des données fictives. Aucun compte Cryptanio ni aucune clé d’API ne sont nécessaires.

```sh
bash tests/run.sh go
```

[Contribuer](../../CONTRIBUTING.fr.md)
