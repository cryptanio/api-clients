# Cryptanio · Java

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Home](../../README.md) · [Quick start](../../docs/quick-start.md) · [API reference](../../docs/api.md) · [Examples](../../examples/README.md)

**Requirements**  JDK 17+, Gson 2.13.2

## Quick start

Call `GET /v1/health` without a key. It reads the current API status and capabilities without creating any data.

## Run from the repository root

```sh
(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)
```

[Health.java](Health.java)

## Add to your application

Compile the source with Gson. The build script fetches and verifies the JAR. Close the stream with try-with-resources.

[`Cryptanio.java`](Cryptanio.java) · [`build.sh`](build.sh)

## Read the latest events

Set `CRYPTANIO_API_KEY` and `CRYPTANIO_PROJECT_ID` on your server. Use a key with `events` read access for this project. The sample requests up to 25 events.

```java
import com.cryptanio.Cryptanio;
import java.util.Map;

class Events {
    public static void main(String[] args) {
        var api = new Cryptanio(System.getenv("CRYPTANIO_API_KEY"));
        var page = api.listEvents(Map.of(
            "project", System.getenv("CRYPTANIO_PROJECT_ID"), "limit", 25));
    }
}
```

[Authentication](../../docs/authentication.md) · [Sandbox](../../docs/sandbox.md) · [Errors and safe retries](../../docs/errors.md) · [Networks and limits](../../docs/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API reference · v1

| Java | HTTP |
| --- | --- |
| `createWatch` | [POST /v1/watches](https://cryptanio.com/docs/reference/create-watch/) |
| `listWatches` | [GET /v1/watches](https://cryptanio.com/docs/reference/list-watches/) |
| `getWatch` | [GET /v1/watches/{id}](https://cryptanio.com/docs/reference/get-watch/) |
| `deleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/docs/reference/delete-watch/) |
| `listEvents` | [GET /v1/events](https://cryptanio.com/docs/reference/list-events/) |
| `listPayments` | [GET /v1/payments](https://cryptanio.com/docs/reference/list-payments/) |
| `createInvoice` | [POST /v1/invoices](https://cryptanio.com/docs/reference/create-invoice/) |
| `listInvoices` | [GET /v1/invoices](https://cryptanio.com/docs/reference/list-invoices/) |
| `getInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/docs/reference/get-invoice/) |
| `cancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/docs/reference/cancel-invoice/) |
| `createEndpoint` | [POST /v1/endpoints](https://cryptanio.com/docs/reference/create-endpoint/) |
| `listEndpoints` | [GET /v1/endpoints](https://cryptanio.com/docs/reference/list-endpoints/) |
| `deleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/docs/reference/delete-endpoint/) |
| `streamEvents` | [GET /v1/stream](https://cryptanio.com/docs/reference/stream-events/) |
| `getHealth` | [GET /v1/health](https://cryptanio.com/docs/reference/get-health/) |
| `listChains` | [GET /v1/chains](https://cryptanio.com/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/docs/reference/simulate/) |

## Local tests

These tests use a local HTTP server and synthetic data. No Cryptanio account or API key is needed.

```sh
bash tests/run.sh java
```

[Contributing](../../CONTRIBUTING.md)
