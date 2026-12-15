# Référence de l’API · v1

[English](../api.md) · [简体中文](../zh-CN/api.md) · [Español](../es/api.md) · [Português](../pt/api.md) · [Deutsch](../de/api.md) · **Français** · [Русский](../ru/api.md) · [한국어](../ko/api.md) · [日本語](../ja/api.md)

[Accueil](../../README.fr.md) · [Démarrage rapide](quick-start.md) · [Exemples](../../examples/README.fr.md)

[Authentification](authentication.md) · [Sandbox](sandbox.md) · [Erreurs et nouvelles tentatives sûres](errors.md) · [Réseaux et limites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

| HTTP | Node.js · TypeScript · PHP · Java · Bash | Python · Rust | Go | C# |
| --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/fr/docs/reference/create-watch/) | `createWatch` | `create_watch` | `CreateWatch` | `CreateWatchAsync` |
| [GET /v1/watches](https://cryptanio.com/fr/docs/reference/list-watches/) | `listWatches` | `list_watches` | `ListWatches` | `ListWatchesAsync` |
| [GET /v1/watches/{id}](https://cryptanio.com/fr/docs/reference/get-watch/) | `getWatch` | `get_watch` | `GetWatch` | `GetWatchAsync` |
| [DELETE /v1/watches/{id}](https://cryptanio.com/fr/docs/reference/delete-watch/) | `deleteWatch` | `delete_watch` | `DeleteWatch` | `DeleteWatchAsync` |
| [GET /v1/events](https://cryptanio.com/fr/docs/reference/list-events/) | `listEvents` | `list_events` | `ListEvents` | `ListEventsAsync` |
| [GET /v1/payments](https://cryptanio.com/fr/docs/reference/list-payments/) | `listPayments` | `list_payments` | `ListPayments` | `ListPaymentsAsync` |
| [POST /v1/invoices](https://cryptanio.com/fr/docs/reference/create-invoice/) | `createInvoice` | `create_invoice` | `CreateInvoice` | `CreateInvoiceAsync` |
| [GET /v1/invoices](https://cryptanio.com/fr/docs/reference/list-invoices/) | `listInvoices` | `list_invoices` | `ListInvoices` | `ListInvoicesAsync` |
| [GET /v1/invoices/{id}](https://cryptanio.com/fr/docs/reference/get-invoice/) | `getInvoice` | `get_invoice` | `GetInvoice` | `GetInvoiceAsync` |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/fr/docs/reference/cancel-invoice/) | `cancelInvoice` | `cancel_invoice` | `CancelInvoice` | `CancelInvoiceAsync` |
| [POST /v1/endpoints](https://cryptanio.com/fr/docs/reference/create-endpoint/) | `createEndpoint` | `create_endpoint` | `CreateEndpoint` | `CreateEndpointAsync` |
| [GET /v1/endpoints](https://cryptanio.com/fr/docs/reference/list-endpoints/) | `listEndpoints` | `list_endpoints` | `ListEndpoints` | `ListEndpointsAsync` |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/fr/docs/reference/delete-endpoint/) | `deleteEndpoint` | `delete_endpoint` | `DeleteEndpoint` | `DeleteEndpointAsync` |
| [GET /v1/stream](https://cryptanio.com/fr/docs/reference/stream-events/) | `streamEvents` | `stream_events` | `StreamEvents` | `StreamEventsAsync` |
| [GET /v1/health](https://cryptanio.com/fr/docs/reference/get-health/) | `getHealth` | `get_health` | `GetHealth` | `GetHealthAsync` |
| [GET /v1/chains](https://cryptanio.com/fr/docs/reference/list-chains/) | `listChains` | `list_chains` | `ListChains` | `ListChainsAsync` |
| [POST /v1/simulate](https://cryptanio.com/fr/docs/reference/simulate/) | `simulate` | `simulate` | `Simulate` | `SimulateAsync` |

## Surveillances Monitoring

Une surveillance appartient à un seul projet Monitoring. Une même adresse peut être utilisée dans plusieurs projets avec des règles indépendantes de direction et d’actifs. Connectez les listes du carnet d’adresses et les sources d’adresses dans Account ; cette API REST n’expose pas leurs commandes de gestion.

La liste est triée par ID décroissant. Si `next_before` est présent, transmettez-le comme `before` dans la requête suivante, en conservant le projet et les filtres. `limit` vaut 50 par défaut et est plafonné à 200. Stockez les ID sous forme de chaînes. Les surveillances supprimées quittent la liste active ; cette suppression ne retire pas l’adresse des autres projets ni du carnet d’adresses.

## Événements et historique

`/v1/events` renvoie les événements accessibles à la clé dans tous les services ; `/v1/payments` est limité à Payments. Filtrez par project, address, chain, type, watch_id et tx_id. `before` est un curseur d’ID, pas une date ; il n’existe pas de filtre from/to. `next_before` permet de récupérer la page suivante.

L’historique des événements détectés est disponible pendant au maximum 30 jours. Il ne constitue pas une archive de chaque message livré : la récupération des messages notice et webhook.test n’y est pas garantie. REST Event possède son propre schéma, distinct des webhooks ; des champs supplémentaires peuvent être ajoutés dans v1.

## États des paiements et factures

L’état d’un paiement blockchain et celui d’une commande sont différents. payment.pending indique une détection avant confirmation suffisante ; payment.confirmed signifie que la règle de confirmation du réseau/projet est atteinte ; payment.rolled_back signale une annulation. N’exécutez pas une commande sur la base d’événements pending, de débits sortants ou d’événements simulés.

| Invoice | Signification |
| --- | --- |
| pending | En attente de paiement |
| seen | Paiement détecté, en attente de confirmation |
| partial | Partie reçue ; régie par la politique de paiement partiel du projet |
| paid | Paiement accepté |
| underpaid | Un sous-paiement nécessite une décision |
| overpaid | Un trop-perçu nécessite une décision selon la politique applicable |
| late | Un paiement après expiration nécessite une décision |
| expired | Délai de paiement expiré |
| canceled | Facture annulée ; l’enregistrement reste consultable |

`needs_decision` est présent pour underpaid, overpaid et late. Résolvez ces états dans Account. Une réorganisation et une réinclusion peuvent produire de nouvelles transitions et un nouveau `payment.revision` ; confirmed n’est pas une garantie inconditionnelle contre les changements futurs.

## Flux SSE

SSE sert à l’intégration côté serveur et à l’affichage en direct ; il ne garantit ni la livraison ni la relecture des événements manqués. Utilisez un client HTTP côté serveur avec l’en-tête Bearer. EventSource standard du navigateur ne peut pas envoyer cet en-tête ; ne placez pas votre clé API dans le code du navigateur ni dans une chaîne de requête.

Les messages utilisent event: payment et leur propre structure StreamEvent, pas webhook v1 ni REST Event. Les commentaires commencent par deux-points ; les signaux de maintien de connexion arrivent environ toutes les 20 secondes. retry: 5000 est une indication de reconnexion. Après une déconnexion, récupérez l’historique disponible des événements blockchain via events.

[Événements webhook](webhooks.md)

## Versions de l’API

Cette référence décrit `v1` dans la version `1.1.3 27` ; mise à jour le 2026-11-17. Avant d’utiliser de nouvelles capacités, vérifiez la version déployée via `GET /v1/health`. La version de la documentation ne confirme pas le déploiement.

| API publique | Contrat |
| --- | --- |
| `https://api.cryptanio.com` | `/v1` |

Utilisez `/v1` pour des intégrations stables. Un chemin sans version sélectionne le contrat stable actuel de l’environnement ; un `/vN` inconnu renvoie `404`. `X-API-Version` identifie le contrat ; `X-Server-Version` et `health.version` identifient la version du produit, pas un autre contrat API.

[Télécharger OpenAPI 3.1](https://cryptanio.com/openapi.json)
