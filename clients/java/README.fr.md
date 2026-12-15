# Cryptanio · Java

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Accueil](../../README.fr.md) · [Démarrage rapide](../../docs/fr/quick-start.md) · [Référence de l’API](../../docs/fr/api.md) · [Exemples](../../examples/README.fr.md)

**Prérequis**  JDK 17+, Gson 2.13.2

## Démarrage rapide

Appelez `GET /v1/health` sans clé pour consulter l’état de l’API et les fonctionnalités disponibles sans créer de données.

## À exécuter à la racine du dépôt

```sh
(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)
```

[Health.java](Health.java)

## Intégration dans votre application

Compilez avec Gson. Le script télécharge et vérifie le JAR. Fermez le flux avec try-with-resources.

[`Cryptanio.java`](Cryptanio.java) · [`build.sh`](build.sh)

## Consulter les derniers événements

Définissez `CRYPTANIO_API_KEY` et `CRYPTANIO_PROJECT_ID` sur le serveur. La clé doit permettre de lire les `events` du projet. L’exemple demande jusqu’à 25 événements.

```java
import com.cryptanio.Cryptanio;
import java.util.Map;

class Events {
    public static void main(String[] args) {
        var api = new Cryptanio(System.getenv("CRYPTANIO_API_KEY"));
        var page = api.listEvents(Map.of(
            "project", System.getenv("CRYPTANIO_PROJECT_ID"), "limit", 25));
    }
}
```

[Authentification](../../docs/fr/authentication.md) · [Sandbox](../../docs/fr/sandbox.md) · [Erreurs et nouvelles tentatives sûres](../../docs/fr/errors.md) · [Réseaux et limites](../../docs/fr/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Référence de l’API · v1

| Java | HTTP |
| --- | --- |
| `createWatch` | [POST /v1/watches](https://cryptanio.com/fr/docs/reference/create-watch/) |
| `listWatches` | [GET /v1/watches](https://cryptanio.com/fr/docs/reference/list-watches/) |
| `getWatch` | [GET /v1/watches/{id}](https://cryptanio.com/fr/docs/reference/get-watch/) |
| `deleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/fr/docs/reference/delete-watch/) |
| `listEvents` | [GET /v1/events](https://cryptanio.com/fr/docs/reference/list-events/) |
| `listPayments` | [GET /v1/payments](https://cryptanio.com/fr/docs/reference/list-payments/) |
| `createInvoice` | [POST /v1/invoices](https://cryptanio.com/fr/docs/reference/create-invoice/) |
| `listInvoices` | [GET /v1/invoices](https://cryptanio.com/fr/docs/reference/list-invoices/) |
| `getInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/fr/docs/reference/get-invoice/) |
| `cancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/fr/docs/reference/cancel-invoice/) |
| `createEndpoint` | [POST /v1/endpoints](https://cryptanio.com/fr/docs/reference/create-endpoint/) |
| `listEndpoints` | [GET /v1/endpoints](https://cryptanio.com/fr/docs/reference/list-endpoints/) |
| `deleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/fr/docs/reference/delete-endpoint/) |
| `streamEvents` | [GET /v1/stream](https://cryptanio.com/fr/docs/reference/stream-events/) |
| `getHealth` | [GET /v1/health](https://cryptanio.com/fr/docs/reference/get-health/) |
| `listChains` | [GET /v1/chains](https://cryptanio.com/fr/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/fr/docs/reference/simulate/) |

## Tests locaux

Les tests utilisent un serveur HTTP local et des données fictives. Aucun compte Cryptanio ni aucune clé d’API ne sont nécessaires.

```sh
bash tests/run.sh java
```

[Contribuer](../../CONTRIBUTING.fr.md)
