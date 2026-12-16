# Accepter un paiement en ETH avec Python et Flask

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Guides](../README.fr.md) · [Référence de l’API](../../docs/fr/api.md) · [Authentification](../../docs/fr/authentication.md) · [Sandbox](../../docs/fr/sandbox.md) · [Gestion des erreurs](../../docs/fr/errors.md)

Créez une page de paiement pour une place d’atelier à `0.01 ETH`. Flask crée la facture, conserve son identifiant sur le serveur et vérifie que le paiement correspond à la commande. Vous pouvez tester tout le parcours sans portefeuille.

[app.py](app.py) · [checkout.html](templates/checkout.html) · [requirements.txt](requirements.txt) · [Python SDK](../../clients/python/README.fr.md) · [Tests locaux](test_app.py)

## Essayer le paiement sans clé

Utilisez Python 3.10 ou une version ultérieure. Lancez ces commandes depuis la racine du dépôt dans un terminal POSIX. La première installation télécharge Flask 3.1.3 et ses dépendances. Les tests et la démo fonctionnent sans clé ni accès à une API externe.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 guides/python-crypto-payments/test_app.py
CRYPTANIO_MODE=demo python3 guides/python-crypto-payments/app.py
```

Ouvrez `http://127.0.0.1:5051/`. Cliquez sur **Create test invoice** et vérifiez que l’état passe à `pending`. Cliquez sur **Simulate payment**, puis sur **Check status**. L’état reste `paid`. La simulation est locale. Aucun fonds n’est transféré et aucune commande n’est livrée.

## Suivre la facture côté serveur

Le formulaire transmet une action et un jeton de protection contre les requêtes falsifiées. Flask fixe le prix, l’actif et le réseau. Le processus conserve en mémoire une seule commande commune à tous les onglets et navigateurs. Redémarrez le serveur pour réinitialiser la démo.

Dans Sandbox, avant d’utiliser la clé, le serveur vérifie que `GET /v1/health` renvoie `sandbox_v1`. Le SDK crée la facture avec `POST /v1/invoices`. Le bouton **Check status** appelle `GET /v1/invoices/{id}` avec l’identifiant enregistré. Le navigateur ne peut ni modifier le montant ni marquer la commande comme payée.

La fonction `wei()` complète la partie décimale jusqu’à 18 chiffres et convertit la chaîne exprimée en ETH en un nombre entier de wei. `verify()` compare `asked` au prix de la commande et `amount_raw` au montant de la facture. Lors de l’actualisation, le montant doit rester celui attribué à la création.

Le serveur vérifie l’identifiant de la facture, le projet, la référence de commande, le réseau, l’actif et `sandbox: true`. Il accepte l’état `paid` uniquement si la somme reçue dans le champ `paid`, exprimée en unités minimales, correspond à `amount_raw`. Examinez séparément tout paiement partiel, tardif ou excédentaire. Le contrôle refuse aussi un montant de facture inférieur au prix et tout paiement signalé par `needs_decision`.

## Connecter le projet à Sandbox

Arrêtez la démo avec `Ctrl+C`. Choisissez dans Sandbox un projet de paiement avec une adresse Ethereum de test pour ETH. Définissez ces variables d’environnement uniquement sur le serveur. Ne mettez aucun secret dans le code, les URL ou l’historique du terminal.

- `CRYPTANIO_API_KEY` — Une clé `ck_test_…` autorisée à consulter et créer des factures dans le projet. Les clés Live sont refusées.
- `CRYPTANIO_PROJECT_ID` — L’identifiant du projet Sandbox sous forme de chaîne.
- `CRYPTANIO_IDEMPOTENCY_KEY` — Une clé d’opération unique pour cette commande, de 16 à 80 caractères parmi les lettres ASCII, les chiffres, les tirets et les traits de soulignement. Enregistrez-la avec la requête avant le premier essai. Utilisez une autre clé pour chaque nouvelle commande.

Relancez le serveur en activant explicitement le mode Sandbox.

```sh
CRYPTANIO_MODE=sandbox python3 guides/python-crypto-payments/app.py
```

Cliquez sur **Create test invoice**. Dans votre compte Sandbox, retrouvez la facture par son identifiant et simulez un paiement confirmé du montant total de la facture. Revenez à la page et cliquez sur **Check status**. L’application n’affiche aucune adresse de paiement. **N’envoyez pas de fonds.** Les destinataires configurés dans Sandbox peuvent recevoir de véritables notifications.

## Résoudre un problème

Si le formulaire renvoie `403` ou `409`, rechargez la page. En cas de `502` ou de `unverified`, vérifiez le projet, les autorisations, l’adresse de test et la facture dans le compte. Si la réponse de création s’est perdue, renvoyez la même requête avec la clé initiale. Après expiration du délai, le résultat de l’opération reste inconnu.

Ce serveur de développement traite une seule commande sur votre ordinateur. Une boutique doit authentifier les utilisateurs, stocker durablement les commandes et empêcher toute double livraison au moyen d’une transaction atomique. Sandbox ne prouve aucun paiement réel.

[Cryptanio Wiki · Qu’est ce qu’une facture](https://cryptanio.com/fr/wiki/quest-ce-quune-facture/)
