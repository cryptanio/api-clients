# Authentification

[English](../authentication.md) · [简体中文](../zh-CN/authentication.md) · [Español](../es/authentication.md) · [Português](../pt/authentication.md) · [Deutsch](../de/authentication.md) · **Français** · [Русский](../ru/authentication.md) · [한국어](../ko/authentication.md) · [日本語](../ja/authentication.md)

[Accueil](../../README.fr.md) · [Démarrage rapide](quick-start.md) · [Référence de l’API](api.md) · [Exemples](../../examples/README.fr.md)

Envoyez `Authorization: Bearer <API_KEY>` depuis votre serveur. Créez une clé Live ou Sandbox dans [Account → API keys](https://account.cryptanio.com/api-keys), limitée aux projets et opérations nécessaires. Utilisez Sandbox pour les tests d’intégration.

Une clé peut autoriser un accès en lecture seule, certaines opérations, un projet ou service et certaines plages IP/CIDR. L’expiration, la suspension et la révocation affectent également l’accès. Pour renouveler une clé, créez sa remplaçante avec les restrictions appropriées, adaptez votre intégration, puis révoquez l’ancienne clé. N’intégrez jamais de clés dans le code du navigateur, les applications mobiles ou les URL.

| Périmètre | Finalité |
| --- | --- |
| `watches` | Surveillance |
| `events` | Événements et paiements |
| `invoices` | Factures Payments |
| `webhooks` | Endpoints webhook |
| `stream` | SSE |
| `simulation` | Simuler un paiement Sandbox |

Les restrictions s’appliquent ensemble et ne se remplacent pas. `401` signifie que la clé n’a pas été acceptée ; `403` peut indiquer des permissions insuffisantes ou une IP interdite. Une ressource inaccessible peut renvoyer `404`. Voir [erreurs et nouvelles tentatives](https://cryptanio.com/fr/docs.html#errors).

Retirez des rapports, journaux et captures d’écran les clés, secrets de webhooks, liens clients, données de compte et de transaction. Révoquez immédiatement toute clé divulguée.

[Sécurité](../../SECURITY.fr.md)
