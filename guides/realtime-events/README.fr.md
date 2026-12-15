# Afficher les événements de paiement en temps réel

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Tous les guides](../README.fr.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [Référence de l’API](../../docs/fr/api.md)

Reliez le serveur de votre tableau de bord à `GET /v1/stream` via Server-Sent Events (SSE). L’exemple affiche uniquement l’identifiant et le type de chaque événement. Ne placez pas la clé Bearer dans le code du navigateur ni dans une URL.

## Exécution locale

Utilisez Node.js 18 ou une version ultérieure. Exécutez les deux commandes à la racine du dépôt. La démonstration et les tests fonctionnent sans paquet supplémentaire, sans clé d’API et sans accès au réseau.

```sh
node guides/realtime-events/main.mjs
node --test guides/realtime-events/main.test.mjs
```

La démonstration affiche `payment.pending` pour l’événement `201`, puis `payment.confirmed` pour le `202` et enfin `{"received":2}`. Un caractère UTF-8 est volontairement réparti sur deux blocs.

## Fonctionnement du code

`streamEvents()` renvoie des octets. Un bloc peut contenir une partie de caractère ou plusieurs messages. La fonction `consume` garde le même `TextDecoder`, reconnaît les fins de ligne LF, CR et CRLF et relie les lignes `data:` par un saut de ligne. Seule une ligne vide termine l’enregistrement.

Le code ignore les commentaires qui maintiennent la connexion et lit le JSON des messages `event: payment`. Les données suivent le format `StreamEvent`. Consultez `event_type` pour identifier le changement, car l’objet `payment` peut être absent.

## Essai dans la Sandbox

Conservez `CRYPTANIO_API_KEY` sur le serveur. L’exemple accepte uniquement une clé `ck_test_…`. Il vérifie que `GET /v1/health` annonce `sandbox_v1` avant d’envoyer la clé.

Accordez à la clé l’autorisation `stream` pour votre projet de test. Démarrez l’écoute, puis simulez un paiement dans ce projet depuis votre compte.

```sh
node guides/realtime-events/main.mjs --sandbox
```

L’écoute prend fin après trois messages, au bout de 60 secondes ou avec Ctrl+C. Vous pouvez aussi renvoyer `false` dans la fonction de rappel. Le code annule la lecture et libère le flux. Un compteur à zéro indique qu’aucun enregistrement complet correspondant n’est arrivé pendant la session.

**N’envoyez jamais de fonds à une adresse de test. Les notifications de la Sandbox peuvent parvenir à de vrais destinataires.**

## Limites et dépannage

Un contenu JSON ou UTF-8 invalide ou un message dépassant la limite de 65 536 caractères de cet exemple interrompt la lecture. Le dernier enregistrement est ignoré s’il est incomplet. En cas d’erreur HTTP `403`, vérifiez les autorisations. Le client ne se reconnecte pas automatiquement. `retry: 5000` suggère de patienter cinq secondes. Le serveur ne rejoue pas les événements via `Last-Event-ID`. Après une coupure, récupérez l’historique disponible avec `listEvents` et éliminez les doublons par `event_id`. Vérifiez séparément la facture avant de livrer la commande.

[Authentification](../../docs/fr/authentication.md) · [Sandbox](../../docs/fr/sandbox.md) · [Erreurs et nouvelles tentatives](../../docs/fr/errors.md)

[Cryptanio Wiki · Que signifient les confirmations de transaction](https://cryptanio.com/fr/wiki/confirmations-de-transaction/)
