# Guide d’intégration pour les assistants IA

[English](integration.md) · [简体中文](integration.zh-CN.md) · [Español](integration.es.md) · [Português](integration.pt.md) · [Deutsch](integration.de.md) · **Français** · [Русский](integration.ru.md) · [한국어](integration.ko.md) · [日本語](integration.ja.md)

[Accueil](../README.fr.md) · [Démarrage rapide](../docs/fr/quick-start.md) · [Référence de l’API](../docs/fr/api.md) · [Exemples](../examples/README.fr.md)

Suivez ces instructions pour intégrer Cryptanio à une application serveur.

Commencez en lecture seule. Demandez une autorisation explicite avant de créer ou modifier des ressources. Ne demandez jamais de clé dans la conversation.

[OpenAPI 3.1](../openapi/openapi.json) · [Docs](https://cryptanio.com/fr/docs.md) · [llms.txt](https://cryptanio.com/docs/llms.txt) · [MCP](https://cryptanio.com/fr/mcp/)

## Authentification

Envoyez `Authorization: Bearer <API_KEY>` depuis votre serveur. Créez une clé Live ou Sandbox dans [Account → API keys](https://account.cryptanio.com/api-keys), limitée aux projets et opérations nécessaires. Utilisez Sandbox pour les tests d’intégration.

Live et Sandbox partagent l’adresse de l’API et le contrat v1. Une clé de test sélectionne les données de test isolées. L’en-tête X-Cryptanio-Mode indique le mode. Vérifiez d’abord sandbox_v1 dans health.capabilities ; la version de documentation ne prouve pas le déploiement.

## Factures Payments

Pour créer une facture ou simuler un paiement, réutilisez le même corps et la même `Idempotency-Key`. Pour les autres écritures, vérifiez d’abord l’état.

Pour une facture interactive, transmettez à l’acheteur la valeur exacte de `checkout_url` reçue à la création. Les liens obtenus ensuite par consultation sont en lecture seule.

Vérifiez la facture via l’API ou un webhook authentifié. Comparez la commande et le paiement avant toute livraison.

Montrez à l’acheteur le réseau, l’actif, l’adresse, `amount` et l’échéance renvoyés. Si `payment_route` est présent, transmettez son `kind` et sa valeur `value` exacte sous forme de chaîne : destination_tag, memo, comment ou reference est nécessaire pour attribuer le paiement à cette facture. Le champ `reference` de la commande est distinct.

## Vérification des signatures

Vérifiez le HMAC sur les octets d’origine du corps avant l’analyse JSON, y compris les espaces et sauts de ligne. La vérification de fraîcheur limite la relecture mais ne remplace pas une déduplication persistante par event_id. Les exemples n’acceptent que les signatures hexadécimales de 64 caractères et les horodatages à moins de 300 secondes de l’heure serveur. Utilisez le secret de la destination webhook concernée.

La livraison a lieu au moins une fois : un événement peut arriver plusieurs fois. Après vérification de la signature, éliminez les doublons par `event_id` dans votre intégration. Enregistrez le traitement et votre modification métier dans une seule transaction de base de données. Une clé tx_id/address/asset ne remplace pas event_id : elle fusionne des transitions, directions et projets différents.

[Authentification](../docs/fr/authentication.md) · [Sandbox](../docs/fr/sandbox.md) · [Erreurs et nouvelles tentatives sûres](../docs/fr/errors.md) · [Réseaux et limites](../docs/fr/limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
