# Erreurs et nouvelles tentatives sûres

[English](../errors.md) · [简体中文](../zh-CN/errors.md) · [Español](../es/errors.md) · [Português](../pt/errors.md) · [Deutsch](../de/errors.md) · **Français** · [Русский](../ru/errors.md) · [한국어](../ko/errors.md) · [日本語](../ja/errors.md)

[Accueil](../../README.fr.md) · [Démarrage rapide](quick-start.md) · [Référence de l’API](api.md) · [Exemples](../../examples/README.fr.md)

```json
{"error":{"code":"forbidden","message":"this API key is read-only"}}
```

Utilisez le statut HTTP et error.code pour la logique, et message pour le diagnostic. Les listes réussies contiennent data ; un objet unique est renvoyé directement. Health utilise son propre schéma status/version, y compris sur 503. Ne dépendez pas de la formulation exacte de message.

| HTTP | Action |
| --- | --- |
| 400 | Corrigez le JSON, les formats et les paramètres ; ne réessayez pas sans modification |
| 401 | Vérifiez la clé, son expiration, sa suspension et sa révocation |
| 403 | Vérifiez les périmètres, la lecture/écriture, le projet, le service, l’IP et la vérification du compte |
| 404 | Vérifiez l’ID, le mode de la clé et l’accès ; les restrictions peuvent masquer la ressource |
| 402 | Limite de surveillances Monitoring ; vérifiez votre offre |
| 409 | Conflit, service inactif, pool occupé ou limite ; examinez le code |
| 429 | Respectez Retry-After ; réduisez le débit global des requêtes du compte |
| 500 / 503 | Réessayez avec un délai progressif limité ; création de facture uniquement avec l’Idempotency-Key d’origine |

Pour créer une facture ou simuler un paiement, réutilisez le même corps et la même `Idempotency-Key`. Pour les autres écritures, vérifiez d’abord l’état.

[Réseaux et limites](limits.md)
