# Cryptanio · PHP

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **Português** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Início](../../README.pt.md) · [Início rápido](../../docs/pt/quick-start.md) · [Referência da API](../../docs/pt/api.md) · [Exemplos](../../examples/README.pt.md)

**Requisitos**  PHP 8.1+, cURL

## Início rápido

Consulte `GET /v1/health` sem chave para verificar o estado da API e os recursos disponíveis sem criar dados.

## Execute na raiz do repositório

```sh
php clients/php/health.php
```

[health.php](health.php)

## Integração no aplicativo

Copie o arquivo de código para a pasta do script do servidor.

[`Cryptanio.php`](Cryptanio.php)

## Consultar os eventos recentes

Defina `CRYPTANIO_API_KEY` e `CRYPTANIO_PROJECT_ID` no servidor. A chave precisa de acesso de leitura a `events` nesse projeto. O exemplo solicita até 25 eventos.

```php
<?php
require __DIR__ . '/Cryptanio.php';

$key = getenv('CRYPTANIO_API_KEY');
$project = getenv('CRYPTANIO_PROJECT_ID');
if (!$key || !$project) throw new RuntimeException('Set the API key and project ID');
$api = new Cryptanio($key);
$page = $api->listEvents(['project' => $project, 'limit' => 25]);
```

[Autenticação](../../docs/pt/authentication.md) · [Sandbox](../../docs/pt/sandbox.md) · [Erros e repetições seguras](../../docs/pt/errors.md) · [Redes e limites](../../docs/pt/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## Referência da API · v1

| PHP | HTTP |
| --- | --- |
| `createWatch` | [POST /v1/watches](https://cryptanio.com/pt/docs/reference/create-watch/) |
| `listWatches` | [GET /v1/watches](https://cryptanio.com/pt/docs/reference/list-watches/) |
| `getWatch` | [GET /v1/watches/{id}](https://cryptanio.com/pt/docs/reference/get-watch/) |
| `deleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/pt/docs/reference/delete-watch/) |
| `listEvents` | [GET /v1/events](https://cryptanio.com/pt/docs/reference/list-events/) |
| `listPayments` | [GET /v1/payments](https://cryptanio.com/pt/docs/reference/list-payments/) |
| `createInvoice` | [POST /v1/invoices](https://cryptanio.com/pt/docs/reference/create-invoice/) |
| `listInvoices` | [GET /v1/invoices](https://cryptanio.com/pt/docs/reference/list-invoices/) |
| `getInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/pt/docs/reference/get-invoice/) |
| `cancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/pt/docs/reference/cancel-invoice/) |
| `createEndpoint` | [POST /v1/endpoints](https://cryptanio.com/pt/docs/reference/create-endpoint/) |
| `listEndpoints` | [GET /v1/endpoints](https://cryptanio.com/pt/docs/reference/list-endpoints/) |
| `deleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/pt/docs/reference/delete-endpoint/) |
| `streamEvents` | [GET /v1/stream](https://cryptanio.com/pt/docs/reference/stream-events/) |
| `getHealth` | [GET /v1/health](https://cryptanio.com/pt/docs/reference/get-health/) |
| `listChains` | [GET /v1/chains](https://cryptanio.com/pt/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/pt/docs/reference/simulate/) |

## Testes locais

Os testes usam um servidor HTTP local e dados fictícios. Não é preciso ter conta na Cryptanio nem chave de API.

```sh
bash tests/run.sh php
```

[Como contribuir](../../CONTRIBUTING.pt.md)
