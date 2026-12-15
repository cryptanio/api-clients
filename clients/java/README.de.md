# Cryptanio · Java

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Startseite](../../README.de.md) · [Schnellstart](../../docs/de/quick-start.md) · [API-Referenz](../../docs/de/api.md) · [Beispiele](../../examples/README.de.md)

**Voraussetzungen**  JDK 17+, Gson 2.13.2

## Schnellstart

Rufen Sie `GET /v1/health` ohne Schlüssel auf. Die Abfrage liest den Status und die verfügbaren Funktionen der API, ohne Daten anzulegen.

## Im Stammverzeichnis des Repositorys ausführen

```sh
(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)
```

[Health.java](Health.java)

## In die Anwendung einbinden

Kompilieren Sie mit Gson. Das Skript lädt die JAR-Datei und prüft sie. Schließen Sie den Stream mit try-with-resources.

[`Cryptanio.java`](Cryptanio.java) · [`build.sh`](build.sh)

## Aktuelle Ereignisse abrufen

Setzen Sie `CRYPTANIO_API_KEY` und `CRYPTANIO_PROJECT_ID` auf dem Server. Der Schlüssel braucht Lesezugriff auf `events` für dieses Projekt. Das Beispiel ruft bis zu 25 Ereignisse ab.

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

[Authentifizierung](../../docs/de/authentication.md) · [Sandbox](../../docs/de/sandbox.md) · [Fehler und sichere Wiederholungen](../../docs/de/errors.md) · [Netzwerke und Limits](../../docs/de/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API-Referenz · v1

| Java | HTTP |
| --- | --- |
| `createWatch` | [POST /v1/watches](https://cryptanio.com/de/docs/reference/create-watch/) |
| `listWatches` | [GET /v1/watches](https://cryptanio.com/de/docs/reference/list-watches/) |
| `getWatch` | [GET /v1/watches/{id}](https://cryptanio.com/de/docs/reference/get-watch/) |
| `deleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/de/docs/reference/delete-watch/) |
| `listEvents` | [GET /v1/events](https://cryptanio.com/de/docs/reference/list-events/) |
| `listPayments` | [GET /v1/payments](https://cryptanio.com/de/docs/reference/list-payments/) |
| `createInvoice` | [POST /v1/invoices](https://cryptanio.com/de/docs/reference/create-invoice/) |
| `listInvoices` | [GET /v1/invoices](https://cryptanio.com/de/docs/reference/list-invoices/) |
| `getInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/de/docs/reference/get-invoice/) |
| `cancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/de/docs/reference/cancel-invoice/) |
| `createEndpoint` | [POST /v1/endpoints](https://cryptanio.com/de/docs/reference/create-endpoint/) |
| `listEndpoints` | [GET /v1/endpoints](https://cryptanio.com/de/docs/reference/list-endpoints/) |
| `deleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/de/docs/reference/delete-endpoint/) |
| `streamEvents` | [GET /v1/stream](https://cryptanio.com/de/docs/reference/stream-events/) |
| `getHealth` | [GET /v1/health](https://cryptanio.com/de/docs/reference/get-health/) |
| `listChains` | [GET /v1/chains](https://cryptanio.com/de/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/de/docs/reference/simulate/) |

## Lokale Tests

Die Tests verwenden einen lokalen HTTP-Server und fiktive Daten. Sie benötigen weder ein Cryptanio-Konto noch einen API-Schlüssel.

```sh
bash tests/run.sh java
```

[Mitwirken](../../CONTRIBUTING.de.md)
