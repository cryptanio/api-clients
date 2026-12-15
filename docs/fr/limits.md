# Réseaux et limites

[English](../limits.md) · [简体中文](../zh-CN/limits.md) · [Español](../es/limits.md) · [Português](../pt/limits.md) · [Deutsch](../de/limits.md) · **Français** · [Русский](../ru/limits.md) · [한국어](../ko/limits.md) · [日本語](../ja/limits.md)

[Accueil](../../README.fr.md) · [Démarrage rapide](quick-start.md) · [Référence de l’API](api.md) · [Exemples](../../examples/README.fr.md)

Utilisez chains sur l’hôte API sélectionné pour son catalogue de réseaux, actifs, capacités et confirmations. La présence dans le catalogue général ne garantit pas qu’un réseau soit activé dans cet environnement ou prenne en charge toutes les opérations. Vérifiez les quotas de service et le budget dans Account ; les prix figurent sur la page Tarifs.

Le quota REST authentifié du compte est de 10 requêtes/s sans service payant, 50 avec un service payant ; les rafales sont de 20/100. Les clés Live partagent ce quota. Sandbox a un quota distinct de 2 requêtes/s avec rafale 4. Un dépassement renvoie 429 avec Retry-After. Les quotas des services et de l’API sont distincts.

[Tarifs et quotas des services](https://cryptanio.com/fr/pricing/)

[GET /v1/health Obtenir l’état de l’API](https://cryptanio.com/fr/docs/reference/get-health/) [GET /v1/chains Lister les réseaux](https://cryptanio.com/fr/docs/reference/list-chains/)

[Sandbox](sandbox.md)

[Erreurs et nouvelles tentatives sûres](errors.md)
