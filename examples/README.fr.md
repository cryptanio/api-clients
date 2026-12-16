# Exemples

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Accueil](../README.fr.md) · [Guides d’intégration](../guides/README.fr.md) · [Démarrage rapide](../docs/fr/quick-start.md) · [Référence de l’API](../docs/fr/api.md)

## Sandbox · Node.js 18+

Utilisez une clé de test avec accès aux factures et droit de simulation. Choisissez un réseau avec une adresse de test dans le projet. L’exemple utilise son actif natif. Les notifications peuvent parvenir aux destinataires réels configurés dans la Sandbox.

Exécutez les étapes séparément. Enregistrez une nouvelle `CRYPTANIO_IDEMPOTENCY_KEY` avant chaque écriture. Réutilisez-la uniquement pour répéter cette étape à l’identique.

[sandbox.mjs](sandbox.mjs) · [Authentification](../docs/fr/authentication.md) · [Sandbox](../docs/fr/sandbox.md)

`CRYPTANIO_API_KEY` (`ck_test_…`) · `CRYPTANIO_PROJECT_ID` · `CRYPTANIO_CHAIN` (`ethereum`) · `CRYPTANIO_AMOUNT` (`0.01`)

| Node.js | Paramètres | Résultat |
| --- | --- | --- |
| `node examples/sandbox.mjs create` | `CRYPTANIO_IDEMPOTENCY_KEY` ① | `invoice_id` → `CRYPTANIO_INVOICE_ID` |
| `node examples/sandbox.mjs pending` | `CRYPTANIO_INVOICE_ID` + `CRYPTANIO_IDEMPOTENCY_KEY` ② | `transaction_id` → `CRYPTANIO_TRANSACTION_ID` |
| `node examples/sandbox.mjs confirmed` | `CRYPTANIO_INVOICE_ID` + `CRYPTANIO_TRANSACTION_ID` + `CRYPTANIO_IDEMPOTENCY_KEY` ③ | `invoice_status` |
| `node examples/sandbox.mjs status` | `CRYPTANIO_INVOICE_ID` | `invoice_status` |

## Surveillances Monitoring

Dans Account, créez un projet avec le service Monitoring actif et une clé autorisant les surveillances et événements. Effectuez la vérification du compte si nécessaire. Copiez l’ID du projet depuis ses paramètres ; ajoutez uniquement une adresse que vous souhaitez réellement surveiller.

[integration.mjs](integration.mjs)

```js
import { Cryptanio } from '../clients/node/cryptanio.mjs';
import { watchAddress } from './integration.mjs';

const api = new Cryptanio(process.env.CRYPTANIO_API_KEY);
const { CRYPTANIO_PROJECT_ID, CRYPTANIO_CHAIN, CRYPTANIO_ADDRESS } = process.env;
if (!CRYPTANIO_PROJECT_ID || !CRYPTANIO_CHAIN || !CRYPTANIO_ADDRESS) throw new Error('Missing input');
const watch = await watchAddress(api, CRYPTANIO_PROJECT_ID, CRYPTANIO_CHAIN, CRYPTANIO_ADDRESS);
```

## Factures Payments · Live

Pour une facture interactive, transmettez à l’acheteur la valeur exacte de `checkout_url` reçue à la création. Les liens obtenus ensuite par consultation sont en lecture seule.

Votre clé doit autoriser `invoices` et Payments ; la clé de l’exemple Monitoring peut être limitée à un autre service. `Idempotency-Key` contient 16-80 lettres ASCII, chiffres, `-` et `_`. Répéter la même requête normalisée avec la même clé renvoie la facture existante avec `201` ; un contenu modifié renvoie `409 conflict`. Les clés d’opération couvrent tout le compte. `reference` ne les remplace pas.

```js
import { startCheckout, hasPaid } from './integration.mjs';

const { invoiceId, checkoutUrl } = await startCheckout(api, {
  project: order.project, reference: order.reference, usd: '12.50'
}, order.operationKey);
```

Vérifiez la facture via l’API ou un webhook authentifié. Comparez la commande et le paiement avant toute livraison.

```js
const paid = await hasPaid(api, { project: order.project, invoiceId: order.invoiceId, reference: order.reference });
```

Montrez à l’acheteur le réseau, l’actif, l’adresse, `amount` et l’échéance renvoyés. Si `payment_route` est présent, transmettez son `kind` et sa valeur `value` exacte sous forme de chaîne : destination_tag, memo, comment ou reference est nécessaire pour attribuer le paiement à cette facture. Le champ `reference` de la commande est distinct.

Utilisez le `payment_uri` renvoyé pour le QR de paiement lorsqu’il est présent. Une référence Solana Pay n’est pas un memo du portefeuille : ne remplacez pas l’URI par une simple adresse et ne le reconstruisez pas. Si le portefeuille ne peut pas inclure l’identifiant requis, proposez au payeur `checkout_url` ou un portefeuille compatible.

## Vérification des signatures

Vérifiez le HMAC sur les octets d’origine du corps avant l’analyse JSON, y compris les espaces et sauts de ligne. La vérification de fraîcheur limite la relecture mais ne remplace pas une déduplication persistante par event_id. Les exemples n’acceptent que les signatures hexadécimales de 64 caractères et les horodatages à moins de 300 secondes de l’heure serveur. Utilisez le secret de la destination webhook concernée.

[Événements webhook](../docs/fr/webhooks.md) · [Node.js](webhooks/webhook-node.mjs) · [Go](webhooks/webhook-go.go)

## Flux SSE

Lisez le flux sur le serveur et fermez-le à la fin.

[readStream](integration.mjs)

SSE sert à l’intégration côté serveur et à l’affichage en direct ; il ne garantit ni la livraison ni la relecture des événements manqués. Utilisez un client HTTP côté serveur avec l’en-tête Bearer. EventSource standard du navigateur ne peut pas envoyer cet en-tête ; ne placez pas votre clé API dans le code du navigateur ni dans une chaîne de requête.

Les messages utilisent event: payment et leur propre structure StreamEvent, pas webhook v1 ni REST Event. Les commentaires commencent par deux-points ; les signaux de maintien de connexion arrivent environ toutes les 20 secondes. retry: 5000 est une indication de reconnexion. Après une déconnexion, récupérez l’historique disponible des événements blockchain via events.

## Tests locaux

Les tests utilisent un serveur HTTP local et des données fictives. Aucun compte Cryptanio ni aucune clé d’API ne sont nécessaires.

```sh
bash tests/run.sh examples
```

## HTTP · REST v1

Les exemples utilisent le mode choisi par votre clé API. Les écritures Live peuvent consommer les quotas du service. Les clés ne sont jamais intégrées aux exemples ; elles sont lues dans les variables d’environnement.

| HTTP | curl | JS | PHP | Go | Rust | Python |
| --- | --- | --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/fr/docs/reference/create-watch/) | [curl](https://cryptanio.com/files/examples/api/create-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-watch.php) | [Go](https://cryptanio.com/files/examples/api/create-watch.go) | [Rust](https://cryptanio.com/files/examples/api/create-watch.rs) | [Python](https://cryptanio.com/files/examples/api/create-watch.py) |
| [GET /v1/watches](https://cryptanio.com/fr/docs/reference/list-watches/) | [curl](https://cryptanio.com/files/examples/api/list-watches.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-watches.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-watches.php) | [Go](https://cryptanio.com/files/examples/api/list-watches.go) | [Rust](https://cryptanio.com/files/examples/api/list-watches.rs) | [Python](https://cryptanio.com/files/examples/api/list-watches.py) |
| [GET /v1/watches/{id}](https://cryptanio.com/fr/docs/reference/get-watch/) | [curl](https://cryptanio.com/files/examples/api/get-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-watch.php) | [Go](https://cryptanio.com/files/examples/api/get-watch.go) | [Rust](https://cryptanio.com/files/examples/api/get-watch.rs) | [Python](https://cryptanio.com/files/examples/api/get-watch.py) |
| [DELETE /v1/watches/{id}](https://cryptanio.com/fr/docs/reference/delete-watch/) | [curl](https://cryptanio.com/files/examples/api/delete-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/delete-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/delete-watch.php) | [Go](https://cryptanio.com/files/examples/api/delete-watch.go) | [Rust](https://cryptanio.com/files/examples/api/delete-watch.rs) | [Python](https://cryptanio.com/files/examples/api/delete-watch.py) |
| [GET /v1/events](https://cryptanio.com/fr/docs/reference/list-events/) | [curl](https://cryptanio.com/files/examples/api/list-events.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-events.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-events.php) | [Go](https://cryptanio.com/files/examples/api/list-events.go) | [Rust](https://cryptanio.com/files/examples/api/list-events.rs) | [Python](https://cryptanio.com/files/examples/api/list-events.py) |
| [GET /v1/payments](https://cryptanio.com/fr/docs/reference/list-payments/) | [curl](https://cryptanio.com/files/examples/api/list-payments.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-payments.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-payments.php) | [Go](https://cryptanio.com/files/examples/api/list-payments.go) | [Rust](https://cryptanio.com/files/examples/api/list-payments.rs) | [Python](https://cryptanio.com/files/examples/api/list-payments.py) |
| [POST /v1/invoices](https://cryptanio.com/fr/docs/reference/create-invoice/) | [curl](https://cryptanio.com/files/examples/api/create-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-invoice.php) | [Go](https://cryptanio.com/files/examples/api/create-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/create-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/create-invoice.py) |
| [GET /v1/invoices](https://cryptanio.com/fr/docs/reference/list-invoices/) | [curl](https://cryptanio.com/files/examples/api/list-invoices.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-invoices.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-invoices.php) | [Go](https://cryptanio.com/files/examples/api/list-invoices.go) | [Rust](https://cryptanio.com/files/examples/api/list-invoices.rs) | [Python](https://cryptanio.com/files/examples/api/list-invoices.py) |
| [GET /v1/invoices/{id}](https://cryptanio.com/fr/docs/reference/get-invoice/) | [curl](https://cryptanio.com/files/examples/api/get-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-invoice.php) | [Go](https://cryptanio.com/files/examples/api/get-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/get-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/get-invoice.py) |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/fr/docs/reference/cancel-invoice/) | [curl](https://cryptanio.com/files/examples/api/cancel-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/cancel-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/cancel-invoice.php) | [Go](https://cryptanio.com/files/examples/api/cancel-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/cancel-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/cancel-invoice.py) |
| [POST /v1/endpoints](https://cryptanio.com/fr/docs/reference/create-endpoint/) | [curl](https://cryptanio.com/files/examples/api/create-endpoint.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-endpoint.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-endpoint.php) | [Go](https://cryptanio.com/files/examples/api/create-endpoint.go) | [Rust](https://cryptanio.com/files/examples/api/create-endpoint.rs) | [Python](https://cryptanio.com/files/examples/api/create-endpoint.py) |
| [GET /v1/endpoints](https://cryptanio.com/fr/docs/reference/list-endpoints/) | [curl](https://cryptanio.com/files/examples/api/list-endpoints.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-endpoints.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-endpoints.php) | [Go](https://cryptanio.com/files/examples/api/list-endpoints.go) | [Rust](https://cryptanio.com/files/examples/api/list-endpoints.rs) | [Python](https://cryptanio.com/files/examples/api/list-endpoints.py) |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/fr/docs/reference/delete-endpoint/) | [curl](https://cryptanio.com/files/examples/api/delete-endpoint.sh) | [Node.js](https://cryptanio.com/files/examples/api/delete-endpoint.mjs) | [PHP](https://cryptanio.com/files/examples/api/delete-endpoint.php) | [Go](https://cryptanio.com/files/examples/api/delete-endpoint.go) | [Rust](https://cryptanio.com/files/examples/api/delete-endpoint.rs) | [Python](https://cryptanio.com/files/examples/api/delete-endpoint.py) |
| [GET /v1/stream](https://cryptanio.com/fr/docs/reference/stream-events/) | [curl](https://cryptanio.com/files/examples/api/stream-events.sh) | [Node.js](https://cryptanio.com/files/examples/api/stream-events.mjs) | [PHP](https://cryptanio.com/files/examples/api/stream-events.php) | [Go](https://cryptanio.com/files/examples/api/stream-events.go) | [Rust](https://cryptanio.com/files/examples/api/stream-events.rs) | [Python](https://cryptanio.com/files/examples/api/stream-events.py) |
| [GET /v1/health](https://cryptanio.com/fr/docs/reference/get-health/) | [curl](https://cryptanio.com/files/examples/api/get-health.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-health.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-health.php) | [Go](https://cryptanio.com/files/examples/api/get-health.go) | [Rust](https://cryptanio.com/files/examples/api/get-health.rs) | [Python](https://cryptanio.com/files/examples/api/get-health.py) |
| [GET /v1/chains](https://cryptanio.com/fr/docs/reference/list-chains/) | [curl](https://cryptanio.com/files/examples/api/list-chains.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-chains.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-chains.php) | [Go](https://cryptanio.com/files/examples/api/list-chains.go) | [Rust](https://cryptanio.com/files/examples/api/list-chains.rs) | [Python](https://cryptanio.com/files/examples/api/list-chains.py) |
| [POST /v1/simulate](https://cryptanio.com/fr/docs/reference/simulate/) | [curl](https://cryptanio.com/files/examples/api/simulate.sh) | [Node.js](https://cryptanio.com/files/examples/api/simulate.mjs) | [PHP](https://cryptanio.com/files/examples/api/simulate.php) | [Go](https://cryptanio.com/files/examples/api/simulate.go) | [Rust](https://cryptanio.com/files/examples/api/simulate.rs) | [Python](https://cryptanio.com/files/examples/api/simulate.py) |
