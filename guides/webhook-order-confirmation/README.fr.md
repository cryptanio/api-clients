# Confirmer une commande une seule fois avec un webhook signé

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guides](../README.fr.md) · [Code](server.mjs) · [Tests](server.test.mjs) · [Authentification](../../docs/fr/authentication.md) · [Sandbox](../../docs/fr/sandbox.md) · [Webhooks](../../docs/fr/webhooks.md) · [Vérification de la signature](../../examples/webhooks/webhook-node.mjs)

Une boutique reçoit deux fois la même notification de paiement. Le serveur vérifie la signature, consulte la facture et enregistre un seul crédit de test dans SQLite. Il accepte une commande du Sandbox définie à l’avance. Il ne crédite pas de compte réel et ne déclenche aucun envoi de marchandise.

## Tester une requête répétée et une requête modifiée

Exécutez les commandes à la racine du dépôt avec Node.js 24 et son module intégré `node:sqlite`. Aucun paquet ni aucune clé ne sont nécessaires. La démonstration fonctionne en mémoire. Les tests vérifient également la réception HTTP sur un port local.

```sh
node guides/webhook-order-confirmation/server.mjs
node --test guides/webhook-order-confirmation/server.test.mjs
```

Vous devez obtenir `200 credited`, `200 duplicate`, `401 invalid` et `Sandbox credits: 1`. L’ajout d’un seul espace au corps signé suffit à invalider la signature.

## Connecter le Sandbox

1. Dans un projet d’acceptation des paiements, créez une facture de test avec une `reference` unique. Conservez sur le serveur les identifiants du projet et de la facture ainsi que la référence. Ne récupérez jamais ces valeurs depuis l’URL de retour de l’acheteur.
2. Configurez un webhook distinct dans le Sandbox pour ce projet. Utilisez une adresse HTTPS publique sur le port 443 et transmettez `POST /webhook` à `127.0.0.1:8787` sans modifier le corps ni les en-têtes de signature. Conservez le secret affiché lors de l’enregistrement.
3. Renseignez `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` et `CRYPTANIO_ORDER_REF` à partir de la commande enregistrée. Utilisez de 1 à 80 caractères parmi les lettres (A–Z, a–z), les chiffres, les traits de soulignement et les traits d’union. Placez une clé `ck_test_…` autorisée à lire les factures dans `CRYPTANIO_API_KEY` et le secret du webhook dans `CRYPTANIO_WEBHOOK_SECRET`.
4. Définissez `CRYPTANIO_ORDER_DB` avec le chemin absolu d’un fichier SQLite dédié dans un dossier privé accessible en écriture hors du dépôt.

```sh
node guides/webhook-order-confirmation/server.mjs --sandbox
```

Attendez le message `Listening`. Dans votre compte, simulez un paiement confirmé pour la facture. Les destinataires configurés peuvent recevoir de vrais messages de test. Relancez la livraison et vérifiez que la table `sandbox_credits` ne contient toujours qu’une ligne. Gardez le même fichier après un redémarrage. Appuyez sur Ctrl+C pour arrêter le serveur.

## Vérifications du serveur

La signature couvre l’horodatage et les octets d’origine. Le serveur tolère un décalage de 300 secondes et un corps de 64 Kio au maximum. Seul un événement `payment.confirmed` entrant pour le projet et la facture attendus déclenche un appel à l’API. La référence doit correspondre à celle de la commande. La facture doit provenir du Sandbox, être à l’état `paid` et ne nécessiter aucune décision.

Une seule insertion enregistre l’événement et le crédit. Les contraintes d’unicité sur l’événement, la facture et la commande au sein du projet empêchent un double crédit, même en cas de livraisons simultanées.

## Interpréter les réponses

- `401` — vérifiez le secret, l’horloge et l’intégrité du corps reçu. `413` indique un corps trop volumineux.
- `204` — le serveur a ignoré un événement hors du scénario. `409` indique que les données de la facture ne correspondent pas.
- `200 review` — contrôlez la facture manuellement. `503` signale une erreur de l’API ou de la base de données. Vous pouvez relancer la livraison.

L’exemple traite uniquement les confirmations. Prévoyez un rapprochement distinct pour les annulations de transactions et les paiements partiels avant d’automatiser l’expédition.

[Cryptanio Wiki · Comment confirmer automatiquement le paiement d’une commande par webhook](https://cryptanio.com/fr/wiki/confirmer-commandes-paiement-crypto-webhook/)
