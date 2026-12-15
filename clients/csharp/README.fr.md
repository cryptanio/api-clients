# Cryptanio · C#

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Accueil](../../README.fr.md) · [Démarrage rapide](../../docs/fr/quick-start.md) · [Référence de l’API](../../docs/fr/api.md) · [Exemples](../../examples/README.fr.md)

**Prérequis**  .NET 10

## Démarrage rapide

Appelez `GET /v1/health` sans clé pour consulter l’état de l’API et les fonctionnalités disponibles sans créer de données.

## À exécuter à la racine du dépôt

```sh
dotnet run --project clients/csharp/Health.csproj
```

[Health.cs](Health.cs)

## Intégration dans votre application

Ajoutez le fichier au projet .NET. Attendez les appels avec await et lisez le flux avec `await foreach`.

[`CryptanioClient.cs`](CryptanioClient.cs) · [`Health.csproj`](Health.csproj)

## Consulter les derniers événements

Définissez `CRYPTANIO_API_KEY` et `CRYPTANIO_PROJECT_ID` sur le serveur. La clé doit permettre de lire les `events` du projet. L’exemple demande jusqu’à 25 événements.

```csharp
using Cryptanio;
using System;
using System.Collections.Generic;

var key = Environment.GetEnvironmentVariable("CRYPTANIO_API_KEY")
    ?? throw new InvalidOperationException("Set CRYPTANIO_API_KEY");
var project = Environment.GetEnvironmentVariable("CRYPTANIO_PROJECT_ID")
    ?? throw new InvalidOperationException("Set CRYPTANIO_PROJECT_ID");
var api = new CryptanioClient(key);
var page = await api.ListEventsAsync(new Dictionary<string, object?> {
    ["project"] = project, ["limit"] = 25
});
```

[Authentification](../../docs/fr/authentication.md) · [Sandbox](../../docs/fr/sandbox.md) · [Erreurs et nouvelles tentatives sûres](../../docs/fr/errors.md) · [Réseaux et limites](../../docs/fr/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Référence de l’API · v1

| C# | HTTP |
| --- | --- |
| `CreateWatchAsync` | [POST /v1/watches](https://cryptanio.com/fr/docs/reference/create-watch/) |
| `ListWatchesAsync` | [GET /v1/watches](https://cryptanio.com/fr/docs/reference/list-watches/) |
| `GetWatchAsync` | [GET /v1/watches/{id}](https://cryptanio.com/fr/docs/reference/get-watch/) |
| `DeleteWatchAsync` | [DELETE /v1/watches/{id}](https://cryptanio.com/fr/docs/reference/delete-watch/) |
| `ListEventsAsync` | [GET /v1/events](https://cryptanio.com/fr/docs/reference/list-events/) |
| `ListPaymentsAsync` | [GET /v1/payments](https://cryptanio.com/fr/docs/reference/list-payments/) |
| `CreateInvoiceAsync` | [POST /v1/invoices](https://cryptanio.com/fr/docs/reference/create-invoice/) |
| `ListInvoicesAsync` | [GET /v1/invoices](https://cryptanio.com/fr/docs/reference/list-invoices/) |
| `GetInvoiceAsync` | [GET /v1/invoices/{id}](https://cryptanio.com/fr/docs/reference/get-invoice/) |
| `CancelInvoiceAsync` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/fr/docs/reference/cancel-invoice/) |
| `CreateEndpointAsync` | [POST /v1/endpoints](https://cryptanio.com/fr/docs/reference/create-endpoint/) |
| `ListEndpointsAsync` | [GET /v1/endpoints](https://cryptanio.com/fr/docs/reference/list-endpoints/) |
| `DeleteEndpointAsync` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/fr/docs/reference/delete-endpoint/) |
| `StreamEventsAsync` | [GET /v1/stream](https://cryptanio.com/fr/docs/reference/stream-events/) |
| `GetHealthAsync` | [GET /v1/health](https://cryptanio.com/fr/docs/reference/get-health/) |
| `ListChainsAsync` | [GET /v1/chains](https://cryptanio.com/fr/docs/reference/list-chains/) |
| `SimulateAsync` | [POST /v1/simulate](https://cryptanio.com/fr/docs/reference/simulate/) |

## Tests locaux

Les tests utilisent un serveur HTTP local et des données fictives. Aucun compte Cryptanio ni aucune clé d’API ne sont nécessaires.

```sh
bash tests/run.sh csharp
```

[Contribuer](../../CONTRIBUTING.fr.md)
