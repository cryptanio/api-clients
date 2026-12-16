# Tester un paiement avant et après l’échéance d’une facture

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Tous les guides](../README.fr.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [Référence de l’API](../../docs/fr/api.md)

Vérifiez comment votre système de commandes traite un paiement à temps et un paiement tardif. Chaque scénario utilise sa propre facture à montant fixe. La simulation ne crée aucune transaction sur la blockchain.

## Exécution locale

Utilisez Node.js 18 ou une version ultérieure. Exécutez les deux commandes à la racine du dépôt. La démonstration et les tests fonctionnent sans paquet supplémentaire, sans clé d’API et sans accès au réseau.

```sh
node guides/sandbox-payments/main.mjs
node --test guides/sandbox-payments/main.test.mjs
```

La facture `301` passe de `seen` à `paid`. Pour la facture `302`, la démonstration affiche `current_status: "late"` et `needs_decision: true`. Dans votre projet, le résultat dépend des règles d’acceptation des paiements tardifs.

## Fonctionnement du code

Après `createInvoice`, le code vérifie le projet, l’identifiant de la facture et le champ `sandbox`. Il appelle `simulate` avec `payment.pending` et conserve le `transaction_id` reçu. Utilisez le même identifiant avec `payment.confirmed` pour confirmer ce paiement. Sans lui, vous en lancez un deuxième.

Chaque écriture utilise un `Idempotency-Key` distinct, composé de l’identifiant d’exécution, du scénario et de l’étape. Une nouvelle tentative peut renvoyer une réponse enregistrée avec `replayed: true`. Enfin, `getInvoice` consulte séparément l’état actuel.

## Essai dans la Sandbox

Conservez `CRYPTANIO_API_KEY` sur le serveur. L’exemple accepte uniquement une clé `ck_test_…`. Il vérifie que `GET /v1/health` annonce `sandbox_v1` avant d’envoyer la clé.

Autorisez l’écriture et activez `invoices` et `simulation`. Choisissez un projet d’encaissement doté d’une adresse de test. Définissez `CRYPTANIO_PROJECT_ID`, le code du réseau `CRYPTANIO_CHAIN` (par exemple `ethereum`) et `CRYPTANIO_AMOUNT`. Indiquez le montant dans la monnaie native du réseau sous forme de chaîne, par exemple `0.01`.

Avant le lancement, conservez ces valeurs et un `CRYPTANIO_RUN_ID` unique de 16 à 60 caractères ASCII. Utilisez des lettres, chiffres, tirets ou traits de soulignement. La commande crée la facture et simule les deux étapes du paiement.

```sh
node guides/sandbox-payments/main.mjs --sandbox
```

Pour un paiement tardif, enregistrez un nouvel identifiant d’exécution et lancez `node guides/sandbox-payments/main.mjs --sandbox late`. Le code crée une autre facture et envoie `action: "late"` sans préciser l’heure ni le type d’événement. Consultez `current_status`. Si `needs_decision` vaut `true`, examinez la facture dans votre compte.

**N’envoyez jamais de fonds à une adresse de test. Les notifications de la Sandbox peuvent parvenir à de vrais destinataires.**

## Limites et dépannage

En cas de dépassement du délai, relancez la même commande avec les valeurs et l’identifiant enregistrés. Un nouvel identifiant peut créer une seconde facture. En cas d’erreur HTTP `409`, vérifiez la demande initiale et la disponibilité des adresses. Pour `429`, respectez le délai indiqué par `Retry-After`. L’exemple ne déclenche aucune livraison. La page de paiement interactive et les abonnements ne sont pas disponibles dans la Sandbox.

[Authentification](../../docs/fr/authentication.md) · [Sandbox](../../docs/fr/sandbox.md) · [Erreurs et nouvelles tentatives](../../docs/fr/errors.md)

[Cryptanio Wiki · Pourquoi une commande reste impayée après l'envoi de cryptomonnaie](https://cryptanio.com/fr/wiki/commande-impayee-apres-paiement-crypto/)
