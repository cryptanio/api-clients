# Événements webhook

[English](../webhooks.md) · [简体中文](../zh-CN/webhooks.md) · [Español](../es/webhooks.md) · [Português](../pt/webhooks.md) · [Deutsch](../de/webhooks.md) · **Français** · [Русский](../ru/webhooks.md) · [한국어](../ko/webhooks.md) · [日本語](../ja/webhooks.md)

[Accueil](../../README.fr.md) · [Démarrage rapide](quick-start.md) · [Référence de l’API](api.md) · [Exemples](../../examples/README.fr.md)

## Vérification des signatures

Vérifiez le HMAC sur les octets d’origine du corps avant l’analyse JSON, y compris les espaces et sauts de ligne. La vérification de fraîcheur limite la relecture mais ne remplace pas une déduplication persistante par event_id. Les exemples n’acceptent que les signatures hexadécimales de 64 caractères et les horodatages à moins de 300 secondes de l’heure serveur. Utilisez le secret de la destination webhook concernée.

[Node.js](../../examples/webhooks/webhook-node.mjs) · [Go](../../examples/webhooks/webhook-go.go)

La livraison a lieu au moins une fois : un événement peut arriver plusieurs fois. Après vérification de la signature, éliminez les doublons par `event_id` dans votre intégration. Enregistrez le traitement et votre modification métier dans une seule transaction de base de données. Une clé tx_id/address/asset ne remplace pas event_id : elle fusionne des transitions, directions et projets différents.

Lisez `event_type` et `event_id` dans le corps signé. Les en-têtes X-Event-Type/X-Event-Id ne sont pas inclus dans le HMAC ; comparez-les au corps si vous les utilisez. Tenez compte de project_id, direction et payment.revision lors de la mise à jour d’un paiement. Ne supposez pas un ordre de livraison ; ignorez sans risque les types inconnus tout en les conservant pour le diagnostic.

| Famille | Corps |
| --- | --- |
| payment.pending / confirmed / rolled_back | Paiement entrant |
| debit.pending / confirmed / rolled_back | Paiement sortant |
| contract.approval / owner_added / owner_removed / threshold_changed / permissions_changed | contract |
| contract.rolled_back | contract |
| asset.unexpected | contract ; l’actif n’est pas crédité comme paiement accepté |
| account.notice / account.notification / treasury.alarm / subscription.notice | notice.subject, notice.text |
| webhook.test | Événement de contrôle sans paiement |

`schema_version: v1` contient payment, contract ou notice selon le type d’événement ; webhook.test n’en contient aucun. Les ID et montants sont des chaînes. amount_raw contient les unités minimales ; amount est une représentation décimale. Vérifiez réseaux et actifs via chains. Les schémas complets des objets sont disponibles dans [OpenAPI](https://cryptanio.com/openapi.json).

| En-tête | Signification |
| --- | --- |
| X-Timestamp | Secondes Unix au moment de la signature |
| X-Signature | hex HMAC-SHA256(timestamp + '.' + raw body) |
| X-Event-Id / X-Event-Type | Comparer au corps signé |
| X-Attempt | Numéro de tentative à partir de 1 |

Renvoyez `2xx` après avoir accepté durablement l’événement. Le délai par tentative est de 10 secondes. Les erreurs réseau, 408, 425, 429 et 5xx sont réessayées pendant au maximum 24 heures, avec des délais de 2 secondes à 15 minutes et une variation aléatoire ; Retry-After est respecté. Les redirections ne sont pas suivies. Les autres 3xx/4xx terminent la livraison ; 410 désactive la destination et sa file d’attente.

## Endpoints webhook

Ajoutez une URL HTTPS publique sur le port 443 pour un projet précis. Les identifiants dans l’URL, les fragments, les redirections et les destinations non publiques sont interdits. Jusqu’à 20 endpoints sont autorisés par compte. Chacun possède un secret distinct, renvoyé uniquement à sa création ; conservez-le sur votre serveur.

[Sandbox](sandbox.md)
