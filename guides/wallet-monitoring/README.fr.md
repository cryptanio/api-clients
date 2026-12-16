# Suivre plusieurs adresses de portefeuille dans un même projet

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Tous les guides](../README.fr.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [Référence de l’API](../../docs/fr/api.md)

Créez un récapitulatif des paiements entrants pour votre tableau de bord. Chaque ligne indique le dernier changement pour une adresse, y compris l’annulation d’un transfert déjà confirmé. L’exemple ne calcule pas le solde du portefeuille.

## Exécution locale

Utilisez Node.js 18 ou une version ultérieure. Exécutez les deux commandes à la racine du dépôt. La démonstration et les tests fonctionnent sans paquet supplémentaire, sans clé d’API et sans accès au réseau.

```sh
node guides/wallet-monitoring/main.mjs
node --test guides/wallet-monitoring/main.test.mjs
```

Le suivi `102` enregistre deux changements. Le plus récent est `payment.rolled_back`. Le suivi `101` enregistre un seul événement `payment.pending`.

## Fonctionnement du code

La fonction `report` appelle `listWatches` et `listEvents` une fois chacun, avec les mêmes filtres de projet et de réseau. Elle indexe les suivis actifs par leur identifiant au format texte et leur associe les événements via `watch_id`. Deux changements sur un même transfert comptent séparément. Un `event_id` répété compte une seule fois.

L’API renvoie les événements les plus récents en premier. Le premier événement correspondant à chaque adresse détermine donc `latest`. Les sorties et les enregistrements sans paiement entrant sont ignorés. Les adresses sans événement correspondant restent visibles avec `changes: 0`.

## Essai dans la Sandbox

Conservez `CRYPTANIO_API_KEY` sur le serveur. L’exemple accepte uniquement une clé `ck_test_…`. Il vérifie que `GET /v1/health` annonce `sandbox_v1` avant d’envoyer la clé.

Renseignez `CRYPTANIO_PROJECT_ID` avec l’identifiant du projet de suivi et `CRYPTANIO_CHAIN` avec le code du réseau, par exemple `ethereum`. Autorisez la lecture de `watches` et `events`. Ajoutez deux adresses de test dans votre compte et simulez un paiement vers l’une d’elles. Cette commande ne fait que lire les données.

```sh
node guides/wallet-monitoring/main.mjs --sandbox
```

Pour ajouter une adresse via l’API, autorisez l’écriture sur `watches`, définissez `CRYPTANIO_ADDRESS` et exécutez `node guides/wallet-monitoring/main.mjs --sandbox add` une fois par adresse. Conservez le `watch_id` reçu. L’exemple utilise la monnaie native du réseau. Si le délai expire, consultez la liste dans votre compte avant de réessayer.

**N’envoyez jamais de fonds à une adresse de test. Les notifications de la Sandbox peuvent parvenir à de vrais destinataires.**

## Limites et dépannage

Le récapitulatif couvre jusqu’à 100 suivis et les 50 derniers événements du projet et du réseau choisis. Si `more_watches` ou `more_events` vaut `true`, passez le `next_before` de la liste correspondante dans `before` en conservant les filtres. Si la liste est vide, vérifiez le réseau et le projet. En cas d’erreur HTTP `403`, vérifiez les deux autorisations et l’accès au projet.

[Authentification](../../docs/fr/authentication.md) · [Sandbox](../../docs/fr/sandbox.md) · [Erreurs et nouvelles tentatives](../../docs/fr/errors.md)

[Cryptanio Wiki · Comment surveiller plusieurs portefeuilles crypto au même endroit](https://cryptanio.com/fr/wiki/surveiller-plusieurs-portefeuilles-crypto/)
