# Accorder 30 jours d’accès après le paiement d’une facture

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Tous les guides](../README.fr.md) · [access.mjs](access.mjs) · [access.test.mjs](access.test.mjs) · [Node.js SDK](../../clients/node/README.fr.md) · [Sandbox](../../docs/fr/sandbox.md)

Un lecteur paie 0,01 ETH pour 30 jours d’accès. Votre application calcule la date d’expiration à partir des factures réglées. Le portefeuille n’est pas débité automatiquement. Pay et les abonnements intégrés de Cryptanio ne sont pas disponibles dans le Sandbox.

## Exécution locale

Lancez les commandes à la racine du dépôt. Node.js 24 LTS fonctionne sans paquet supplémentaire. Les démonstrations utilisent des données locales et ne nécessitent aucune clé API.

```sh
node guides/subscription-access/access.mjs
node --test guides/subscription-access/access.test.mjs
```

Le premier contrôle renvoie `granted`, le suivant `duplicate`. Dans l’exemple, le paiement du 1er janvier ouvre l’accès jusqu’au 31 janvier à 12 h UTC. SQLite enregistre chaque facture une seule fois. Un renouvellement anticipé ajoute 30 jours à l’échéance actuelle. Si l’accès a expiré, la nouvelle période commence au moment du paiement.

## Essai dans la Sandbox

Dans le Sandbox, créez une facture de 0,01 ETH sur Ethereum avec une `reference` unique pour cette période. Simulez un paiement confirmé. Renseignez `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID` et `CRYPTANIO_REFERENCE` à partir de la commande enregistrée. Dans `CRYPTANIO_API_KEY`, indiquez une clé `ck_test_` avec accès en lecture à `invoices`.

```sh
node guides/subscription-access/access.mjs --sandbox
```

La commande consulte deux fois la facture. Il faut un état `paid` sans décision en attente et un montant reçu `paid` identique à `amount_raw`. Avec `hold`, l’accès reste inchangé. En cas d’erreur, vérifiez la commande, le montant et l’heure UTC du serveur. La démonstration fonctionne en mémoire. Dans votre application, conservez une base de données persistante et reliez la commande au compte côté serveur.

**Conservez les secrets sur le serveur. N’envoyez jamais de fonds à une adresse de test. Les notifications de la Sandbox peuvent parvenir à de vrais destinataires.**

[Cryptanio Wiki · Comment accepter les paiements en cryptomonnaie pour un abonnement](https://cryptanio.com/fr/wiki/accepter-paiements-abonnement-cryptomonnaie/)
