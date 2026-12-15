# Tester le paiement d’une facture avec un bot Telegram

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guides](../README.fr.md) · [Code](bot.mjs) · [Tests](bot.test.mjs) · [Authentification](../../docs/fr/authentication.md) · [Sandbox](../../docs/fr/sandbox.md)

Un client commande une tasse. Le bot crée une facture de test de 0,01 ETH, simule un virement et vérifie l’état de la facture. Il ne communique aucune adresse de portefeuille, n’encaisse pas de fonds et ne déclenche aucune expédition. Pour vendre des biens ou services numériques dans Telegram, utilisez [Telegram Stars](https://core.telegram.org/bots/payments-stars).

## Essayer la conversation hors ligne

Exécutez les commandes à la racine du dépôt avec Node.js 24. Aucun paquet, compte ou identifiant n’est nécessaire. La démonstration simule les deux services. Les tests vérifient aussi le client Node.js à l’aide d’un serveur HTTP local.

```sh
node guides/telegram-payment-bot/bot.mjs
node --test guides/telegram-payment-bot/bot.test.mjs
```

Après `/invoice`, vous verrez `pending`, puis `paid` après `/simulate`. La conversation utilise des données fictives. Aucun message n’est transmis à Telegram.

## Créer une facture dans le Sandbox sans Telegram

Cette étape enregistre des données dans Cryptanio. Les destinataires configurés dans le Sandbox peuvent recevoir de véritables notifications. Ajoutez une adresse de test Ethereum à un projet d’acceptation des paiements, puis définissez les variables d’environnement sur le serveur.

- `CRYPTANIO_API_KEY` — clé `ck_test_…` avec accès en écriture et autorisations `invoices` et `simulation`.
- `CRYPTANIO_PROJECT_ID` — identifiant du projet.
- `CRYPTANIO_ORDER_REF` — référence de commande unique, par exemple `mug-42`. Utilisez de 1 à 80 caractères parmi les lettres (A–Z, a–z), les chiffres, les traits de soulignement et les traits d’union.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox
```

Le script vérifie la disponibilité de `sandbox_v1`, crée la facture et simule la confirmation si le paiement est encore en attente. Il consulte ensuite l’état à jour via l’API. Vérifiez la facture dans votre compte. Utilisez une nouvelle référence pour chaque nouvelle commande.

## Activer une seule conversation privée

Cette commande se connecte à Telegram et envoie de vraies réponses. Utilisez un bot de test dédié, sans webhook Telegram actif ni autre processus qui relève ses messages. Enregistrez son jeton dans `TELEGRAM_BOT_TOKEN` et votre identifiant numérique d’utilisateur dans `TELEGRAM_USER_ID`. Ne laissez apparaître ni le jeton ni la clé API dans les conversations ou les journaux.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox --telegram
```

Envoyez `/start`, puis `/invoice`, `/simulate` et `/status`. Le bot utilise [getUpdates](https://core.telegram.org/bots/api#getupdates) et vérifie à la fois l’expéditeur et la conversation privée. Il ignore les messages transférés, les groupes et les commandes antérieures au démarrage. Appuyez sur Ctrl+C pour l’arrêter.

## Si la réponse se perd

Redémarrez avec le même projet, la même référence et le même utilisateur autorisé. Envoyez `/invoice` pour récupérer la facture. Le bot calcule deux clés d’opération distinctes et stables, une pour la création et une pour la simulation. Changer de référence peut créer une deuxième facture. En cas d’arrêt, vérifiez les autorisations, les limites et les connexions simultanées à Telegram. L’état `review` nécessite une vérification manuelle. Cet exemple gère une seule commande et refuse les clés Live.

[Cryptanio Wiki · Comment accepter des paiements en cryptomonnaie dans un bot Telegram](https://cryptanio.com/fr/wiki/accepter-paiements-crypto-bot-telegram/)
