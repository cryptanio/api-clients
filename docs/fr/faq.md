# Questions fréquentes

[English](../faq.md) · [简体中文](../zh-CN/faq.md) · [Español](../es/faq.md) · [Português](../pt/faq.md) · [Deutsch](../de/faq.md) · **Français** · [Русский](../ru/faq.md) · [한국어](../ko/faq.md) · [日本語](../ja/faq.md)

[Accueil](../../README.fr.md) · [Démarrage rapide](quick-start.md) · [Référence de l’API](api.md) · [Exemples](../../examples/README.fr.md)

## Puis-je tester sans compte ?

L’état et les réseaux sont publics. Pour simuler un paiement, il faut une clé de test.

## Quel lien de paiement envoyer ?

Pour une facture interactive, transmettez à l’acheteur la valeur exacte de `checkout_url` reçue à la création. Les liens obtenus ensuite par consultation sont en lecture seule.

## Le retour du client confirme-t-il le paiement ?

Vérifiez la facture via l’API ou un webhook authentifié. Comparez la commande et le paiement avant toute livraison.

## Puis-je réessayer après un délai dépassé ?

Pour créer une facture ou simuler un paiement, réutilisez le même corps et la même `Idempotency-Key`. Pour les autres écritures, vérifiez d’abord l’état.

[Authentification](authentication.md) · [Sandbox](sandbox.md) · [Erreurs et nouvelles tentatives sûres](errors.md) · [Réseaux et limites](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
