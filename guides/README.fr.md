# Guides d’intégration

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Accueil](../README.fr.md) · [Démarrage rapide](../docs/fr/quick-start.md) · [Exemples](../examples/README.fr.md) · [Sandbox](../docs/fr/sandbox.md)

Commencez par la démonstration locale de chaque guide. Lancez les commandes à la racine du dépôt. Node.js 24 LTS fonctionne sans paquet supplémentaire. Les démonstrations utilisent des données locales et ne nécessitent aucune clé API.

| Guide | Outils |
| --- | --- |
| [Accepter un paiement en ETH avec Python et Flask](python-crypto-payments/README.fr.md) | Python 3.10+ · Flask 3.1.3 |
| [Accepter des USDT sur Ethereum avec PHP](php-usdt-payments/README.fr.md) | PHP 8.1+ · cURL · Python 3.10+ |
| [Tester le paiement d’une facture avec un bot Telegram](telegram-payment-bot/README.fr.md) | Node.js 24 |
| [Confirmer une commande une seule fois avec un webhook signé](webhook-order-confirmation/README.fr.md) | Node.js 24 · SQLite |
| [Suivre plusieurs adresses de portefeuille dans un même projet](wallet-monitoring/README.fr.md) | Node.js 18+ |
| [Du panier à la facture en USDT](shopping-cart/README.fr.md) | Node.js 24 |
| [Créer une page de dons avec Cryptanio Pay](crypto-donations/README.fr.md) | Node.js 24 |
| [Accorder 30 jours d’accès après le paiement d’une facture](subscription-access/README.fr.md) | Node.js 24 · SQLite |
| [Afficher les événements de paiement en temps réel](realtime-events/README.fr.md) | Node.js 18+ |
| [Tester un paiement avant et après l’échéance d’une facture](sandbox-payments/README.fr.md) | Node.js 18+ |

## Exécuter les dix exemples et leurs tests

Bash · Python 3.10+ · PHP 8.1+ · cURL · Node.js 24 LTS · [GitHub Actions](../.github/workflows/check.yml)

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 tests/docs.py
bash tests/guides.sh
```

**Conservez les secrets sur le serveur. N’envoyez jamais de fonds à une adresse de test. Les notifications de la Sandbox peuvent parvenir à de vrais destinataires.**
