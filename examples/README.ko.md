# 예제

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[홈](../README.ko.md) · [연동 가이드](../guides/README.ko.md) · [빠른 시작](../docs/ko/quick-start.md) · [API 레퍼런스](../docs/ko/api.md)

## Sandbox · Node.js 18+

청구서 접근 및 시뮬레이션 권한이 있는 테스트 키를 사용하세요. 프로젝트에 테스트 주소가 있는 네트워크를 선택하세요. 이 예제는 해당 네트워크의 기본 자산을 사용합니다. Sandbox에 설정된 실제 수신자에게 알림이 전송될 수 있습니다.

명령을 한 단계씩 실행하세요. 쓰기 전에 매번 새로운 `CRYPTANIO_IDEMPOTENCY_KEY`를 저장하세요. 같은 입력으로 같은 단계를 재시도할 때만 재사용하세요.

[sandbox.mjs](sandbox.mjs) · [인증](../docs/ko/authentication.md) · [Sandbox](../docs/ko/sandbox.md)

`CRYPTANIO_API_KEY` (`ck_test_…`) · `CRYPTANIO_PROJECT_ID` · `CRYPTANIO_CHAIN` (`ethereum`) · `CRYPTANIO_AMOUNT` (`0.01`)

| Node.js | 입력 | 결과 |
| --- | --- | --- |
| `node examples/sandbox.mjs create` | `CRYPTANIO_IDEMPOTENCY_KEY` ① | `invoice_id` → `CRYPTANIO_INVOICE_ID` |
| `node examples/sandbox.mjs pending` | `CRYPTANIO_INVOICE_ID` + `CRYPTANIO_IDEMPOTENCY_KEY` ② | `transaction_id` → `CRYPTANIO_TRANSACTION_ID` |
| `node examples/sandbox.mjs confirmed` | `CRYPTANIO_INVOICE_ID` + `CRYPTANIO_TRANSACTION_ID` + `CRYPTANIO_IDEMPOTENCY_KEY` ③ | `invoice_status` |
| `node examples/sandbox.mjs status` | `CRYPTANIO_INVOICE_ID` | `invoice_status` |

## Monitoring 감시

Account에서 활성 Monitoring 서비스가 있는 프로젝트와 watches 및 events 권한이 있는 키를 만드세요. 필요한 경우 계정 인증을 완료하세요. 설정에서 프로젝트 ID를 복사하고 실제로 모니터링하려는 주소만 추가하세요.

[integration.mjs](integration.mjs)

```js
import { Cryptanio } from '../clients/node/cryptanio.mjs';
import { watchAddress } from './integration.mjs';

const api = new Cryptanio(process.env.CRYPTANIO_API_KEY);
const { CRYPTANIO_PROJECT_ID, CRYPTANIO_CHAIN, CRYPTANIO_ADDRESS } = process.env;
if (!CRYPTANIO_PROJECT_ID || !CRYPTANIO_CHAIN || !CRYPTANIO_ADDRESS) throw new Error('Missing input');
const watch = await watchAddress(api, CRYPTANIO_PROJECT_ID, CRYPTANIO_CHAIN, CRYPTANIO_ADDRESS);
```

## Payments 청구서 · Live

구매자가 결제 방법을 고르는 경우 청구서 생성 시 반환된 `checkout_url`을 그대로 보내세요. 이후 조회로 받은 링크는 읽기 전용입니다.

키는 `invoices`과 Payments를 허용해야 합니다. Monitoring 예시의 키는 다른 서비스로 제한되었을 수 있습니다. `Idempotency-Key`은 16-80자로, ASCII 문자, 숫자, `-` 및 `_`으로 구성됩니다. 같은 키로 동일한 정규화 요청을 반복하면 `201`와 기존 청구서를 반환하고, 내용이 바뀌면 `409 conflict`를 반환합니다. 작업 키는 계정 전체에서 적용됩니다. `reference`은 대체 수단이 아닙니다.

```js
import { startCheckout, hasPaid } from './integration.mjs';

const { invoiceId, checkoutUrl } = await startCheckout(api, {
  project: order.project, reference: order.reference, usd: '12.50'
}, order.operationKey);
```

API나 서명을 검증한 웹훅으로 청구서를 확인하세요. 상품을 제공하기 전에 주문과 결제 정보를 대조하세요.

```js
const paid = await hasPaid(api, { project: order.project, invoiceId: order.invoiceId, reference: order.reference });
```

구매자에게 반환된 네트워크, 자산, 주소, `amount`, 만료 시간을 표시하세요. `payment_route`이 있으면 해당 `kind`와 정확한 문자열 `value`도 전달하세요. destination_tag, memo, comment 또는 reference는 이 인보이스에 결제를 연결하는 데 필수입니다. 주문의 `reference` 필드는 별개입니다.

반환된 `payment_uri`이 있으면 결제 QR에 그대로 사용하세요. Solana Pay reference는 지갑 memo가 아닙니다. URI를 단순 주소로 바꾸거나 다시 조립하지 마세요. 지갑이 필수 식별자를 포함할 수 없으면 결제자에게 `checkout_url` 또는 호환 지갑을 안내하세요.

## 서명 검증

JSON 분석 전에 공백과 줄바꿈을 포함한 원본 본문 바이트로 HMAC을 검증하세요. 시간 검사는 재생 공격을 제한하지만 영구적인 event_id 중복 제거를 대체하지 않습니다. 예시는 64자 16진수 서명과 서버 시간 기준 300초 이내의 타임스탬프만 허용합니다. 해당 웹훅 대상의 비밀 값을 사용하세요.

[웹훅 이벤트](../docs/ko/webhooks.md) · [Node.js](webhooks/webhook-node.mjs) · [Go](webhooks/webhook-go.go)

## SSE 스트림

서버에서 스트림을 읽고 작업 후 닫으세요.

[readStream](integration.mjs)

SSE는 서버 통합과 실시간 표시용입니다. 전달이나 누락 이벤트 재생을 보장하지 않습니다. Bearer 헤더를 사용하는 서버 측 HTTP 클라이언트를 사용하세요. 표준 브라우저 EventSource는 이 헤더를 보낼 수 없습니다. 브라우저 코드나 쿼리 문자열에 API 키를 넣지 마세요.

메시지는 event: payment와 자체 StreamEvent 구조를 사용하며 webhook v1이나 REST Event와 다릅니다. 주석은 콜론으로 시작하고 하트비트는 약 20초마다 도착합니다. retry: 5000은 재연결 힌트입니다. 연결이 끊긴 후에는 events에서 조회 가능한 블록체인 이벤트 기록을 가져오세요.

## 로컬 테스트

테스트에는 로컬 HTTP 서버와 가상 데이터를 사용합니다. Cryptanio 계정이나 API 키는 필요하지 않습니다.

```sh
bash tests/run.sh examples
```

## HTTP · REST v1

예제는 API 키로 선택한 모드를 사용합니다. Live 쓰기는 서비스 할당량을 소비할 수 있습니다. 키는 예제에 포함되지 않으며 환경 변수에서 읽습니다.

| HTTP | curl | JS | PHP | Go | Rust | Python |
| --- | --- | --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/ko/docs/reference/create-watch/) | [curl](https://cryptanio.com/files/examples/api/create-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-watch.php) | [Go](https://cryptanio.com/files/examples/api/create-watch.go) | [Rust](https://cryptanio.com/files/examples/api/create-watch.rs) | [Python](https://cryptanio.com/files/examples/api/create-watch.py) |
| [GET /v1/watches](https://cryptanio.com/ko/docs/reference/list-watches/) | [curl](https://cryptanio.com/files/examples/api/list-watches.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-watches.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-watches.php) | [Go](https://cryptanio.com/files/examples/api/list-watches.go) | [Rust](https://cryptanio.com/files/examples/api/list-watches.rs) | [Python](https://cryptanio.com/files/examples/api/list-watches.py) |
| [GET /v1/watches/{id}](https://cryptanio.com/ko/docs/reference/get-watch/) | [curl](https://cryptanio.com/files/examples/api/get-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-watch.php) | [Go](https://cryptanio.com/files/examples/api/get-watch.go) | [Rust](https://cryptanio.com/files/examples/api/get-watch.rs) | [Python](https://cryptanio.com/files/examples/api/get-watch.py) |
| [DELETE /v1/watches/{id}](https://cryptanio.com/ko/docs/reference/delete-watch/) | [curl](https://cryptanio.com/files/examples/api/delete-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/delete-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/delete-watch.php) | [Go](https://cryptanio.com/files/examples/api/delete-watch.go) | [Rust](https://cryptanio.com/files/examples/api/delete-watch.rs) | [Python](https://cryptanio.com/files/examples/api/delete-watch.py) |
| [GET /v1/events](https://cryptanio.com/ko/docs/reference/list-events/) | [curl](https://cryptanio.com/files/examples/api/list-events.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-events.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-events.php) | [Go](https://cryptanio.com/files/examples/api/list-events.go) | [Rust](https://cryptanio.com/files/examples/api/list-events.rs) | [Python](https://cryptanio.com/files/examples/api/list-events.py) |
| [GET /v1/payments](https://cryptanio.com/ko/docs/reference/list-payments/) | [curl](https://cryptanio.com/files/examples/api/list-payments.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-payments.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-payments.php) | [Go](https://cryptanio.com/files/examples/api/list-payments.go) | [Rust](https://cryptanio.com/files/examples/api/list-payments.rs) | [Python](https://cryptanio.com/files/examples/api/list-payments.py) |
| [POST /v1/invoices](https://cryptanio.com/ko/docs/reference/create-invoice/) | [curl](https://cryptanio.com/files/examples/api/create-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-invoice.php) | [Go](https://cryptanio.com/files/examples/api/create-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/create-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/create-invoice.py) |
| [GET /v1/invoices](https://cryptanio.com/ko/docs/reference/list-invoices/) | [curl](https://cryptanio.com/files/examples/api/list-invoices.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-invoices.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-invoices.php) | [Go](https://cryptanio.com/files/examples/api/list-invoices.go) | [Rust](https://cryptanio.com/files/examples/api/list-invoices.rs) | [Python](https://cryptanio.com/files/examples/api/list-invoices.py) |
| [GET /v1/invoices/{id}](https://cryptanio.com/ko/docs/reference/get-invoice/) | [curl](https://cryptanio.com/files/examples/api/get-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-invoice.php) | [Go](https://cryptanio.com/files/examples/api/get-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/get-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/get-invoice.py) |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ko/docs/reference/cancel-invoice/) | [curl](https://cryptanio.com/files/examples/api/cancel-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/cancel-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/cancel-invoice.php) | [Go](https://cryptanio.com/files/examples/api/cancel-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/cancel-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/cancel-invoice.py) |
| [POST /v1/endpoints](https://cryptanio.com/ko/docs/reference/create-endpoint/) | [curl](https://cryptanio.com/files/examples/api/create-endpoint.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-endpoint.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-endpoint.php) | [Go](https://cryptanio.com/files/examples/api/create-endpoint.go) | [Rust](https://cryptanio.com/files/examples/api/create-endpoint.rs) | [Python](https://cryptanio.com/files/examples/api/create-endpoint.py) |
| [GET /v1/endpoints](https://cryptanio.com/ko/docs/reference/list-endpoints/) | [curl](https://cryptanio.com/files/examples/api/list-endpoints.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-endpoints.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-endpoints.php) | [Go](https://cryptanio.com/files/examples/api/list-endpoints.go) | [Rust](https://cryptanio.com/files/examples/api/list-endpoints.rs) | [Python](https://cryptanio.com/files/examples/api/list-endpoints.py) |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/ko/docs/reference/delete-endpoint/) | [curl](https://cryptanio.com/files/examples/api/delete-endpoint.sh) | [Node.js](https://cryptanio.com/files/examples/api/delete-endpoint.mjs) | [PHP](https://cryptanio.com/files/examples/api/delete-endpoint.php) | [Go](https://cryptanio.com/files/examples/api/delete-endpoint.go) | [Rust](https://cryptanio.com/files/examples/api/delete-endpoint.rs) | [Python](https://cryptanio.com/files/examples/api/delete-endpoint.py) |
| [GET /v1/stream](https://cryptanio.com/ko/docs/reference/stream-events/) | [curl](https://cryptanio.com/files/examples/api/stream-events.sh) | [Node.js](https://cryptanio.com/files/examples/api/stream-events.mjs) | [PHP](https://cryptanio.com/files/examples/api/stream-events.php) | [Go](https://cryptanio.com/files/examples/api/stream-events.go) | [Rust](https://cryptanio.com/files/examples/api/stream-events.rs) | [Python](https://cryptanio.com/files/examples/api/stream-events.py) |
| [GET /v1/health](https://cryptanio.com/ko/docs/reference/get-health/) | [curl](https://cryptanio.com/files/examples/api/get-health.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-health.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-health.php) | [Go](https://cryptanio.com/files/examples/api/get-health.go) | [Rust](https://cryptanio.com/files/examples/api/get-health.rs) | [Python](https://cryptanio.com/files/examples/api/get-health.py) |
| [GET /v1/chains](https://cryptanio.com/ko/docs/reference/list-chains/) | [curl](https://cryptanio.com/files/examples/api/list-chains.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-chains.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-chains.php) | [Go](https://cryptanio.com/files/examples/api/list-chains.go) | [Rust](https://cryptanio.com/files/examples/api/list-chains.rs) | [Python](https://cryptanio.com/files/examples/api/list-chains.py) |
| [POST /v1/simulate](https://cryptanio.com/ko/docs/reference/simulate/) | [curl](https://cryptanio.com/files/examples/api/simulate.sh) | [Node.js](https://cryptanio.com/files/examples/api/simulate.mjs) | [PHP](https://cryptanio.com/files/examples/api/simulate.php) | [Go](https://cryptanio.com/files/examples/api/simulate.go) | [Rust](https://cryptanio.com/files/examples/api/simulate.rs) | [Python](https://cryptanio.com/files/examples/api/simulate.py) |
