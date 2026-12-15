# Contribuer

[English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh-CN.md) · [Español](CONTRIBUTING.es.md) · [Português](CONTRIBUTING.pt.md) · [Deutsch](CONTRIBUTING.de.md) · **Français** · [Русский](CONTRIBUTING.ru.md) · [한국어](CONTRIBUTING.ko.md) · [日本語](CONTRIBUTING.ja.md)

[Accueil](README.fr.md) · [Démarrage rapide](docs/fr/quick-start.md) · [Référence de l’API](docs/fr/api.md) · [Exemples](examples/README.fr.md)

Respectez OpenAPI pour les méthodes publiques. Ajoutez un test local, mettez à jour les neuf traductions et décrivez le résultat attendu. Utilisez des données fictives.

Retirez des rapports, journaux et captures d’écran les clés, secrets de webhooks, liens clients, données de compte et de transaction. Révoquez immédiatement toute clé divulguée.

## Tests locaux

Les tests utilisent un serveur HTTP local et des données fictives. Aucun compte Cryptanio ni aucune clé d’API ne sont nécessaires.

Python 3.10+ · Node.js 24.3+ · TypeScript 5.9 · PHP 8.1+ (cURL) · Go 1.22+ · Rust (Cargo) · JDK 17+ · .NET 10 · Bash 3.2+ · ShellCheck · curl 8.4+ · jq 1.6+

```sh
python3 tests/docs.py
bash tests/run.sh
```

Python + Node.js

```sh
bash tests/run.sh python node
```

OpenAPI 3.1

```sh
python3 -m venv .venv
.venv/bin/pip install openapi-spec-validator==0.9.0
.venv/bin/openapi-spec-validator openapi/openapi.json
```

[Sécurité](SECURITY.fr.md) · [MIT](LICENSE)
