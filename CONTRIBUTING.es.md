# Cómo contribuir

[English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh-CN.md) · **Español** · [Português](CONTRIBUTING.pt.md) · [Deutsch](CONTRIBUTING.de.md) · [Français](CONTRIBUTING.fr.md) · [Русский](CONTRIBUTING.ru.md) · [한국어](CONTRIBUTING.ko.md) · [日本語](CONTRIBUTING.ja.md)

[Inicio](README.es.md) · [Inicio rápido](docs/es/quick-start.md) · [Referencia de la API](docs/es/api.md) · [Ejemplos](examples/README.es.md)

Mantén los métodos públicos alineados con OpenAPI. Añade una prueba local, actualiza las nueve traducciones y explica el resultado esperado. Usa datos ficticios.

Elimina claves, secretos de webhooks, enlaces de compradores y datos de cuentas y transacciones de informes, registros y capturas. Revoca de inmediato cualquier clave expuesta.

## Pruebas locales

Las pruebas usan un servidor HTTP local y datos ficticios. No necesitas una cuenta de Cryptanio ni una clave de API.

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

[Seguridad](SECURITY.es.md) · [MIT](LICENSE)
