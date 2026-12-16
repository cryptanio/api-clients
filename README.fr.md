<img src="assets/mark.svg" width="64" alt="">

# Clients de l’API Cryptanio

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

**Connectez votre serveur à [Cryptanio](https://cryptanio.com/fr/) pour accepter les paiements en cryptomonnaies, émettre des factures et surveiller les adresses de vos portefeuilles.** Les neuf clients prennent chacun en charge les 17 opérations de l’API REST publique v1, y compris le flux d’événements et la simulation de paiements dans le Sandbox.

[Démarrage rapide](docs/fr/quick-start.md) · [Référence de l’API](docs/fr/api.md) · [OpenAPI](openapi/openapi.json) · [Exemples](examples/README.fr.md) · [Guides d’intégration](guides/README.fr.md) · [Documentation en ligne](https://cryptanio.com/fr/docs.html)

## Première requête sans clé

Exécutez cette commande à la racine du dépôt avec Python 3.10 ou une version ultérieure. Aucun paquet supplémentaire n’est nécessaire.

```sh
python3 clients/python/health.py
```

Le client appelle `GET /v1/health` et affiche l’état du service au format JSON. Avant de simuler un paiement, vérifiez que `capabilities` contient `sandbox_v1`.

## Choisir un client

Le guide de chaque langage explique comment configurer le client et vérifier l’état du service avec la même requête.

| Client | Prérequis |
| --- | --- |
| [Python](clients/python/README.fr.md) | Python 3.10+ |
| [Node.js](clients/node/README.fr.md) | Node.js 18+ |
| [TypeScript](clients/typescript/README.fr.md) | Node.js 24.3+ |
| [PHP](clients/php/README.fr.md) | PHP 8.1+, cURL |
| [Go](clients/go/README.fr.md) | Go 1.22+ |
| [Rust](clients/rust/README.fr.md) | Rust 2021, Cargo, reqwest 0.12, serde_json 1 |
| [Java](clients/java/README.fr.md) | JDK 17+, Gson |
| [C#](clients/csharp/README.fr.md) | .NET 10 |
| [Bash](clients/bash/README.fr.md) | Bash 3.2+, curl 8.4+, jq 1.6+ |

## Guides d’intégration

Chaque guide propose un exemple utilisable sans identifiants et des tests à relancer en local.

- [Accepter un paiement en ETH avec Python et Flask](guides/python-crypto-payments/README.fr.md)
- [Tester le paiement d’une facture avec un bot Telegram](guides/telegram-payment-bot/README.fr.md)
- [Confirmer une commande une seule fois avec un webhook signé](guides/webhook-order-confirmation/README.fr.md)

**[Voir les 10 guides](guides/README.fr.md)**

## Tester un paiement

1. Créez une [clé de test](docs/fr/authentication.md) avec les autorisations nécessaires. Conservez-la sur votre serveur. Live et Sandbox utilisent la même adresse `https://api.cryptanio.com/v1`. Une clé `ck_test_…` sélectionne le mode Sandbox et une clé `ck_live_…` le mode Live.
2. Dans le [Sandbox](docs/fr/sandbox.md), créez une facture avec un mode de paiement prédéfini. Simulez un paiement avec `POST /v1/simulate` et vérifiez l’état de la facture. **N’envoyez jamais de fonds à une adresse de test.**
3. Testez la [livraison des webhooks](docs/fr/webhooks.md). Vérifiez la signature à partir du corps original de la requête et ne traitez chaque `event_id` qu’une seule fois.

## Avant d’accepter des paiements réels

- **Évitez les doublons de facturation.** Enregistrez le corps de la requête et la clé `Idempotency-Key` avant l’envoi. Si le délai d’attente est dépassé, renvoyez la requête avec le même corps et la même clé.
- **Préservez les informations de paiement.** Conservez les montants sous forme de chaînes de caractères. Si l’API renvoie `payment_route`, affichez le tag, le mémo, le commentaire ou la référence sans modifier la valeur reçue.
- **Confirmez le paiement sur le serveur.** Vérifiez l’état de la facture avant de livrer la commande. L’acheteur peut revenir de la page de paiement sans avoir payé.

## Ressources d’intégration

[Erreurs et nouvelles tentatives](docs/fr/errors.md) · [Limites](docs/fr/limits.md) · [Questions fréquentes](docs/fr/faq.md) · [Guide d’intégration pour l’IA](ai/integration.fr.md) · [MCP](https://cryptanio.com/fr/mcp/)

[Contributions et tests](CONTRIBUTING.fr.md) · [Sécurité](SECURITY.fr.md) · [Journal des modifications](CHANGELOG.fr.md) · [Assistance](https://cryptanio.com/fr/contact/)

© 2026 Cryptanio. La [licence MIT](LICENSE) couvre le code des clients, les exemples et la documentation. L’utilisation de Cryptanio est soumise aux [conditions du service](https://cryptanio.com/fr/terms/).
