# Du panier à la facture en USDT

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Tous les guides](../README.fr.md) · [shop.mjs](shop.mjs) · [shop.test.mjs](shop.test.mjs) · [Node.js SDK](../../clients/node/README.fr.md) · [Sandbox](../../docs/fr/sandbox.md)

Le client choisit deux affiches à 12,95 USDT et une carte à 2,05 USDT. Le serveur lit uniquement les références et les quantités, refuse les lignes en double et calcule le total en centièmes d’USDT à partir de son catalogue.

## Exécution locale

Lancez les commandes à la racine du dépôt. Node.js 24 LTS fonctionne sans paquet supplémentaire. Les démonstrations utilisent des données locales et ne nécessitent aucune clé API.

```sh
node guides/shopping-cart/shop.mjs
node --test guides/shopping-cart/shop.test.mjs
```

Les deux lignes indiquent un total de `27.95`. Affichez à l’acheteur le montant `toSend`, ici `27.950001`. Cryptanio peut l’ajuster pour distinguer les factures. Comparez `asked` au prix et `paid` à `amount_raw`. Seule la seconde ligne autorise la livraison. La démo n’expédie rien.

## Essai dans la Sandbox

Enregistrez le panier et une clé unique `CRYPTANIO_IDEMPOTENCY_KEY` de 16 à 80 lettres ASCII, chiffres, tirets ou traits de soulignement. Définissez `CRYPTANIO_PROJECT_ID` et `CRYPTANIO_API_KEY` avec une clé `ck_test_` autorisée à créer et lire les `invoices`. Activez USDT sur Ethereum dans le projet de test.

```sh
node guides/shopping-cart/shop.mjs --sandbox
```

La commande crée une facture de test et consulte son état actuel. Simulez le paiement dans votre compte. En cas de délai dépassé, répétez la requête initiale avec la même clé. Gardez l’identifiant de la facture pour les vérifications suivantes. Si le panier change, créez une autre commande avec une nouvelle clé. Tout écart ou `needs_decision` bloque la livraison automatique.

**Conservez les secrets sur le serveur. N’envoyez jamais de fonds à une adresse de test. Les notifications de la Sandbox peuvent parvenir à de vrais destinataires.**

[Cryptanio Wiki · Comment accepter des paiements en cryptomonnaie sur votre site](https://cryptanio.com/fr/wiki/accepter-paiements-cryptomonnaies-site/)
