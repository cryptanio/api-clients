# Sandbox · v1

[English](../sandbox.md) · [简体中文](../zh-CN/sandbox.md) · [Español](../es/sandbox.md) · [Português](../pt/sandbox.md) · [Deutsch](../de/sandbox.md) · **Français** · [Русский](../ru/sandbox.md) · [한국어](../ko/sandbox.md) · [日本語](../ja/sandbox.md)

[Accueil](../../README.fr.md) · [Démarrage rapide](quick-start.md) · [Référence de l’API](api.md) · [Exemples](../../examples/README.fr.md)

Live et Sandbox partagent l’adresse de l’API et le contrat v1. Une clé de test sélectionne les données de test isolées. L’en-tête X-Cryptanio-Mode indique le mode. Vérifiez d’abord sandbox_v1 dans health.capabilities ; la version de documentation ne prouve pas le déploiement.

Sandbox permet de tester les adresses, factures, événements, livraisons, notifications et clés API sans service payant ni transfert de cryptomonnaie. Pay et les abonnements ne sont pas inclus dans cette version.

- Ouvrez [Sandbox dans Account](https://account.cryptanio.com/payments?environment=sandbox) et choisissez un projet. Dans un espace de service, un bouton à droite de la barre des projets indique le mode actuel. Ouvrez-le pour choisir Live ou Sandbox. Sur un écran étroit, les projets et les commandes restent sur une seule ligne ; faites défiler les projets ou ouvrez leur liste.
- Dans Adresses, ajoutez une adresse de test. Dans Factures, créez une facture de test en précisant le réseau et le montant.
- Avant de simuler un paiement, ouvrez Notifications et ajoutez un webhook distinct ou activez explicitement les e-mails ou Telegram. Les destinataires Live ne sont pas repris. Les messages de test sont envoyés aux destinations réelles que vous sélectionnez.
- Sélectionnez Simuler un paiement à côté d’une adresse ou d’une facture. Dans la même fenêtre ouverte, appliquez Paiement en attente, puis Confirmer le paiement pour poursuivre cette transaction. Choisissez Nouveau paiement pour un transfert supplémentaire distinct. Vérifiez ensuite Événements et Livraisons.

Les 200 factures par jour constituent un quota de création, pas une limite de simultanéité. Pour un même montant demandé sur une adresse, au plus 20 factures peuvent être ouvertes. Le montant retourné peut varier de quelques unités minimales ; utilisez le montant exact de la réponse. La clôture libère le créneau ; une autre adresse de test utilise un pool distinct.

POST /v1/simulate nécessite une clé de test avec écriture, le droit simulation et Idempotency-Key. Fournissez exactement invoice_id ou watch_id. Omettez transaction_id pour un nouveau paiement et conservez l’identifiant retourné pour confirmer ou annuler cette transaction. Une répétition garde sa clé d’opération et son corps ; la transition suivante utilise une nouvelle clé.

## Exemples

Utilisez une clé de test avec accès aux factures et droit de simulation. Choisissez un réseau avec une adresse de test dans le projet. L’exemple utilise son actif natif. Les notifications peuvent parvenir aux destinataires réels configurés dans la Sandbox.

[Exemples](../../examples/README.fr.md)

Utilisez amount_raw pour un sous-paiement, un versement supplémentaire ou un trop-perçu. Une transaction de test conserve son montant et son actif. expire et late ne concernent que la facture choisie. L’expiration ne crée ni événement ni webhook ; un paiement tardif suit les règles normales d’acceptation, vérifiez donc invoice_status.

Les webhooks utilisent HTTPS et le format de signature habituel avec un secret Sandbox distinct. Les destinataires sont configurés explicitement et jamais hérités de Live. E-mail et Telegram sont désactivés par défaut. Historique et renvoi restent dans Sandbox. Renvoyer un webhook ne crée pas un autre paiement.

Sandbox ne consomme pas les soldes ni quotas Live et ne demande pas de données blockchain ou de change. Limites du compte : 2 requêtes/s, rafale 4, 100 adresses actives, 200 factures et 500 événements par jour UTC, 200 tentatives physiques de livraison par jour UTC. Chaque livraison a au plus 3 tentatives et expire après 1 heure ou au prochain minuit UTC, selon la première échéance.

Les adresses de démonstration utilisent les formats habituels. N’y envoyez pas de fonds réels. Sandbox ne fournit ni solde de portefeuille, ni QR de paiement, ni lien de paiement mainnet.

Les factures, événements, livraisons et scénarios de test sont conservés 30 jours et peuvent être supprimés lors de l’opération Sandbox suivante. Les adresses de test actives restent jusqu’à leur suppression par vous.

Chaque nouvel envoi réserve toutes les 3 tentatives dans le quota quotidien de 200. Cela permet au plus 66 nouveaux envois par compte et jour UTC, même si la première tentative réussit.

[Authentification](authentication.md) · [Erreurs et nouvelles tentatives sûres](errors.md) · [Réseaux et limites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
