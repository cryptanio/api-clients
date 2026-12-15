# Démarrage rapide

[English](../quick-start.md) · [简体中文](../zh-CN/quick-start.md) · [Español](../es/quick-start.md) · [Português](../pt/quick-start.md) · [Deutsch](../de/quick-start.md) · **Français** · [Русский](../ru/quick-start.md) · [한국어](../ko/quick-start.md) · [日本語](../ja/quick-start.md)

[Accueil](../../README.fr.md) · [Référence de l’API](api.md) · [Exemples](../../examples/README.fr.md)

Appelez `GET /v1/health` sans clé pour consulter l’état de l’API et les fonctionnalités disponibles sans créer de données.

Choisissez une commande. La première compilation peut télécharger des dépendances. La version et les fonctionnalités indiquées peuvent changer.

## À exécuter à la racine du dépôt

| Client | macOS / Linux |
| --- | --- |
| [Python](../../clients/python/README.fr.md) | `python3 clients/python/health.py` |
| [Node.js](../../clients/node/README.fr.md) | `node clients/node/health.mjs` |
| [TypeScript](../../clients/typescript/README.fr.md) | `node clients/typescript/health.mts` |
| [PHP](../../clients/php/README.fr.md) | `php clients/php/health.php` |
| [Go](../../clients/go/README.fr.md) | `(cd clients/go && go run ./cmd/health)` |
| [Rust](../../clients/rust/README.fr.md) | `cargo run --locked --manifest-path clients/rust/Cargo.toml --example health` |
| [Java](../../clients/java/README.fr.md) | `(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)` |
| [C#](../../clients/csharp/README.fr.md) | `dotnet run --project clients/csharp/Health.csproj` |
| [Bash](../../clients/bash/README.fr.md) | `bash clients/bash/cryptanio.sh getHealth` |

## Réponse attendue

```json
{
  "status": "ok",
  "version": "1.1.3 27",
  "capabilities": [
    "sandbox_v1"
  ]
}
```

## Commencer

L’API est destinée à votre serveur. Configurez les services et les pools d’adresses Live dans Account, ou choisissez Sandbox pour les tests d’intégration.

- Vérifiez votre compte. Pour Live, activez le service nécessaire dans [My services](https://account.cryptanio.com/finance/services) ; les tests Sandbox ne nécessitent aucun service payant.
- Créez une [clé API](https://account.cryptanio.com/api-keys) avec les permissions minimales et conservez-la sur votre serveur.
- Choisissez votre tâche : [surveiller une adresse](https://cryptanio.com/fr/docs.html#quickstart), [créer une facture](https://cryptanio.com/fr/docs.html#invoices) ou [recevoir des événements](https://cryptanio.com/fr/docs.html#webhooks).

Les exemples utilisent le mode choisi par votre clé API. Les écritures Live peuvent consommer les quotas du service. Les clés ne sont jamais intégrées aux exemples ; elles sont lues dans les variables d’environnement.

[Commencer avec Sandbox sans envoyer de cryptomonnaie](https://cryptanio.com/fr/docs.html#sandbox)

[Authentification](authentication.md) · [Sandbox](sandbox.md) · [Erreurs et nouvelles tentatives sûres](errors.md) · [Réseaux et limites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
