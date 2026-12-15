# Accepter des USDT sur Ethereum avec PHP

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guides](../README.fr.md) · [Référence de l’API](../../docs/fr/api.md) · [Authentification](../../docs/fr/authentication.md) · [Sandbox](../../docs/fr/sandbox.md) · [Gestion des erreurs](../../docs/fr/errors.md)

Facturez un tirage photo au prix de `12.50 USDT`. Cet exemple utilise le jeton ERC-20 sur Ethereum. Vous verrez pourquoi le montant de la facture peut différer légèrement du prix de la commande et comment PHP vérifie ces deux valeurs.

[public/index.php](public/index.php) · [checkout.php](checkout.php) · [PHP SDK](../../clients/php/README.fr.md) · [Tests locaux](test_checkout.py)

## Essayer le paiement sans clé

Utilisez PHP 8.1 ou une version ultérieure avec cURL et les sessions activées. Les tests utilisent aussi la bibliothèque standard de Python 3.10 ou version ultérieure. Exécutez les commandes à la racine du dépôt. L’option `-t` limite l’accès du navigateur au répertoire `public`. Le SDK et le traitement côté serveur restent en dehors de ce répertoire. Aucune clé ni API externe n’est nécessaire.

```sh
python3 guides/php-usdt-payments/test_checkout.py
CRYPTANIO_MODE=demo php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

Ouvrez `http://127.0.0.1:8052/`. Cliquez sur **Create test invoice** et vérifiez que l’état passe à `pending`. Cliquez sur **Simulate payment**, puis sur **Check status**. L’état reste `paid`. La simulation est locale. Aucun fonds n’est transféré et aucune commande n’est livrée.

## Suivre la facture côté serveur

Le formulaire transmet une action et un jeton de protection contre les requêtes falsifiées. PHP conserve les données vérifiées de la facture dans la session. Dans la démo, `asked` vaut `12.5` et `amount` vaut `12.500001`. Un écart d’une unité minimale permet de distinguer deux factures. Supprimez le cookie de session pour recommencer.

Dans Sandbox, avant d’utiliser la clé, le serveur vérifie que `GET /v1/health` renvoie `sandbox_v1`. Le SDK crée la facture avec `POST /v1/invoices`. Le bouton **Check status** appelle `GET /v1/invoices/{id}` avec l’identifiant enregistré. Le navigateur ne peut ni modifier le montant ni marquer la commande comme payée.

La fonction `units()` complète la partie décimale jusqu’à six chiffres sans calcul en virgule flottante. La facture de démonstration représente `12500001` unités minimales. `verifyInvoice()` compare `asked` au prix, vérifie `amount_raw` et contrôle à chaque actualisation que le montant reste celui de la facture initiale. La précision peut varier selon le réseau.

Le serveur vérifie l’identifiant de la facture, le projet, la référence de commande, le réseau, l’actif et `sandbox: true`. Il accepte l’état `paid` uniquement si la somme reçue dans le champ `paid`, exprimée en unités minimales, correspond à `amount_raw`. Examinez séparément tout paiement partiel, tardif ou excédentaire. Le contrôle refuse aussi un montant de facture inférieur au prix et tout paiement signalé par `needs_decision`.

## Connecter le projet à Sandbox

Arrêtez la démo avec `Ctrl+C`. Choisissez dans Sandbox un projet de paiement avec une adresse Ethereum de test pour USDT. Définissez ces variables d’environnement uniquement sur le serveur. Ne mettez aucun secret dans le code, les URL ou l’historique du terminal.

- `CRYPTANIO_API_KEY` — Une clé `ck_test_…` autorisée à consulter et créer des factures dans le projet. Les clés Live sont refusées.
- `CRYPTANIO_PROJECT_ID` — L’identifiant du projet Sandbox sous forme de chaîne.
- `CRYPTANIO_IDEMPOTENCY_KEY` — Une clé d’opération unique pour cette commande, de 16 à 80 caractères parmi les lettres ASCII, les chiffres, les tirets et les traits de soulignement. Enregistrez-la avec la requête avant le premier essai. Utilisez une autre clé pour chaque nouvelle commande.

Relancez le serveur en activant explicitement le mode Sandbox.

```sh
CRYPTANIO_MODE=sandbox php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

Cliquez sur **Create test invoice**. Dans votre compte Sandbox, retrouvez la facture par son identifiant et simulez un paiement confirmé du montant total de la facture. Revenez à la page et cliquez sur **Check status**. L’application n’affiche aucune adresse de paiement. **N’envoyez pas de fonds.** Les destinataires configurés dans Sandbox peuvent recevoir de véritables notifications.

## Résoudre un problème

Si le formulaire renvoie `403` ou `409`, rechargez la page. En cas de `502` ou de `unverified`, vérifiez le projet, les autorisations, l’adresse de test et la facture dans le compte. Si la réponse de création s’est perdue, renvoyez la même requête avec la clé initiale. Après expiration du délai, le résultat de l’opération reste inconnu.

Ce serveur de développement traite une seule commande sur votre ordinateur. Une boutique doit authentifier les utilisateurs, stocker durablement les commandes et empêcher toute double livraison au moyen d’une transaction atomique. Sandbox ne prouve aucun paiement réel.

[Cryptanio Wiki · Comment accepter des paiements en USDT sur votre site](https://cryptanio.com/fr/wiki/accepter-paiements-usdt-site-web/)
