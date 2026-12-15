# Cryptanio · TypeScript

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[홈](../../README.ko.md) · [빠른 시작](../../docs/ko/quick-start.md) · [API 레퍼런스](../../docs/ko/api.md) · [예제](../../examples/README.ko.md)

**요구 사항**  Node.js 24.3+ · TypeScript 5.9+ (`tsc`) · `@types/node`

## 빠른 시작

키 없이 `GET /v1/health`를 호출하세요. 데이터를 생성하지 않고 현재 API 상태와 지원 기능을 확인할 수 있습니다.

## 저장소 루트에서 실행

```sh
node clients/typescript/health.mts
```

[health.mts](health.mts)

## 애플리케이션에 추가하기

TypeScript 모듈과 선언 파일을 함께 두세요. 공유 실행 코드를 사용하려면 Node.js 폴더를 TypeScript 폴더와 같은 수준에 두어야 합니다.

[`cryptanio.mjs`](cryptanio.mjs) · [`cryptanio.d.mts`](cryptanio.d.mts) · [`../node/cryptanio.mjs`](../node/cryptanio.mjs)

## 최근 이벤트 조회

서버에 `CRYPTANIO_API_KEY`와 `CRYPTANIO_PROJECT_ID`를 설정하세요. 해당 프로젝트에서 `events` 읽기 권한이 있는 키가 필요합니다. 예제는 이벤트를 최대 25개 요청합니다.

```ts
import { Cryptanio, type EventList } from './cryptanio.mjs';

const key = process.env.CRYPTANIO_API_KEY;
const project = process.env.CRYPTANIO_PROJECT_ID;
if (!key || !project) throw new Error('Set the API key and project ID');
const api = new Cryptanio(key);
const page: EventList = await api.listEvents({ project, limit: 25 });
```

[인증](../../docs/ko/authentication.md) · [Sandbox](../../docs/ko/sandbox.md) · [오류 및 안전한 재시도](../../docs/ko/errors.md) · [네트워크 및 한도](../../docs/ko/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API 레퍼런스 · v1

| TypeScript | HTTP |
| --- | --- |
| `createWatch` | [POST /v1/watches](https://cryptanio.com/ko/docs/reference/create-watch/) |
| `listWatches` | [GET /v1/watches](https://cryptanio.com/ko/docs/reference/list-watches/) |
| `getWatch` | [GET /v1/watches/{id}](https://cryptanio.com/ko/docs/reference/get-watch/) |
| `deleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/ko/docs/reference/delete-watch/) |
| `listEvents` | [GET /v1/events](https://cryptanio.com/ko/docs/reference/list-events/) |
| `listPayments` | [GET /v1/payments](https://cryptanio.com/ko/docs/reference/list-payments/) |
| `createInvoice` | [POST /v1/invoices](https://cryptanio.com/ko/docs/reference/create-invoice/) |
| `listInvoices` | [GET /v1/invoices](https://cryptanio.com/ko/docs/reference/list-invoices/) |
| `getInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/ko/docs/reference/get-invoice/) |
| `cancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ko/docs/reference/cancel-invoice/) |
| `createEndpoint` | [POST /v1/endpoints](https://cryptanio.com/ko/docs/reference/create-endpoint/) |
| `listEndpoints` | [GET /v1/endpoints](https://cryptanio.com/ko/docs/reference/list-endpoints/) |
| `deleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/ko/docs/reference/delete-endpoint/) |
| `streamEvents` | [GET /v1/stream](https://cryptanio.com/ko/docs/reference/stream-events/) |
| `getHealth` | [GET /v1/health](https://cryptanio.com/ko/docs/reference/get-health/) |
| `listChains` | [GET /v1/chains](https://cryptanio.com/ko/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/ko/docs/reference/simulate/) |

## 로컬 테스트

테스트에는 로컬 HTTP 서버와 가상 데이터를 사용합니다. Cryptanio 계정이나 API 키는 필요하지 않습니다.

```sh
bash tests/run.sh typescript
```

[기여 방법](../../CONTRIBUTING.ko.md)
