# API 레퍼런스 · v1

[English](../api.md) · [简体中文](../zh-CN/api.md) · [Español](../es/api.md) · [Português](../pt/api.md) · [Deutsch](../de/api.md) · [Français](../fr/api.md) · [Русский](../ru/api.md) · **한국어** · [日本語](../ja/api.md)

[홈](../../README.ko.md) · [빠른 시작](quick-start.md) · [예제](../../examples/README.ko.md)

[인증](authentication.md) · [Sandbox](sandbox.md) · [오류 및 안전한 재시도](errors.md) · [네트워크 및 한도](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

| HTTP | Node.js · TypeScript · PHP · Java · Bash | Python · Rust | Go | C# |
| --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/ko/docs/reference/create-watch/) | `createWatch` | `create_watch` | `CreateWatch` | `CreateWatchAsync` |
| [GET /v1/watches](https://cryptanio.com/ko/docs/reference/list-watches/) | `listWatches` | `list_watches` | `ListWatches` | `ListWatchesAsync` |
| [GET /v1/watches/{id}](https://cryptanio.com/ko/docs/reference/get-watch/) | `getWatch` | `get_watch` | `GetWatch` | `GetWatchAsync` |
| [DELETE /v1/watches/{id}](https://cryptanio.com/ko/docs/reference/delete-watch/) | `deleteWatch` | `delete_watch` | `DeleteWatch` | `DeleteWatchAsync` |
| [GET /v1/events](https://cryptanio.com/ko/docs/reference/list-events/) | `listEvents` | `list_events` | `ListEvents` | `ListEventsAsync` |
| [GET /v1/payments](https://cryptanio.com/ko/docs/reference/list-payments/) | `listPayments` | `list_payments` | `ListPayments` | `ListPaymentsAsync` |
| [POST /v1/invoices](https://cryptanio.com/ko/docs/reference/create-invoice/) | `createInvoice` | `create_invoice` | `CreateInvoice` | `CreateInvoiceAsync` |
| [GET /v1/invoices](https://cryptanio.com/ko/docs/reference/list-invoices/) | `listInvoices` | `list_invoices` | `ListInvoices` | `ListInvoicesAsync` |
| [GET /v1/invoices/{id}](https://cryptanio.com/ko/docs/reference/get-invoice/) | `getInvoice` | `get_invoice` | `GetInvoice` | `GetInvoiceAsync` |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/ko/docs/reference/cancel-invoice/) | `cancelInvoice` | `cancel_invoice` | `CancelInvoice` | `CancelInvoiceAsync` |
| [POST /v1/endpoints](https://cryptanio.com/ko/docs/reference/create-endpoint/) | `createEndpoint` | `create_endpoint` | `CreateEndpoint` | `CreateEndpointAsync` |
| [GET /v1/endpoints](https://cryptanio.com/ko/docs/reference/list-endpoints/) | `listEndpoints` | `list_endpoints` | `ListEndpoints` | `ListEndpointsAsync` |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/ko/docs/reference/delete-endpoint/) | `deleteEndpoint` | `delete_endpoint` | `DeleteEndpoint` | `DeleteEndpointAsync` |
| [GET /v1/stream](https://cryptanio.com/ko/docs/reference/stream-events/) | `streamEvents` | `stream_events` | `StreamEvents` | `StreamEventsAsync` |
| [GET /v1/health](https://cryptanio.com/ko/docs/reference/get-health/) | `getHealth` | `get_health` | `GetHealth` | `GetHealthAsync` |
| [GET /v1/chains](https://cryptanio.com/ko/docs/reference/list-chains/) | `listChains` | `list_chains` | `ListChains` | `ListChainsAsync` |
| [POST /v1/simulate](https://cryptanio.com/ko/docs/reference/simulate/) | `simulate` | `simulate` | `Simulate` | `SimulateAsync` |

## Monitoring 감시

관찰 대상은 Monitoring 프로젝트 하나에 속합니다. 같은 주소를 여러 프로젝트에서 독립적인 방향과 자산 규칙으로 사용할 수 있습니다. 주소록 목록과 Address Sources는 Account에서 연결하세요. 이 REST API는 해당 관리 명령을 제공하지 않습니다.

목록은 ID 내림차순입니다. `next_before`이 있으면 다음 요청에서 `before`로 전달하고 프로젝트와 필터를 유지하세요. `limit`의 기본값은 50, 최대값은 200입니다. ID는 문자열로 저장하세요. 제거된 모니터링은 활성 목록에서 빠지지만 다른 프로젝트나 주소록의 주소를 삭제하지는 않습니다.

## 이벤트 및 기록

`/v1/events`은 서비스 전체에서 키에 허용된 이벤트를 반환하고 `/v1/payments`은 Payments로 한정됩니다. project, address, chain, type, watch_id 및 tx_id로 필터링하세요. `before`는 날짜가 아닌 ID 커서입니다. from/to 필터는 없습니다. `next_before`으로 다음 페이지를 조회합니다.

감지된 이벤트 기록은 최대 30일 동안 조회할 수 있습니다. 모든 전달 메시지의 보관소는 아니며 notice와 webhook.test 메시지는 이 기록에서 복구가 보장되지 않습니다. REST Event는 웹훅과 별도의 스키마를 사용합니다. v1 내에서 필드가 추가될 수 있습니다.

## 결제 및 청구서 상태

블록체인 결제 상태와 주문 상태는 다릅니다. payment.pending은 충분한 확인 전의 감지, payment.confirmed는 네트워크/프로젝트의 확인 규칙 충족, payment.rolled_back은 거래 되돌림을 의미합니다. pending, 출금 또는 모의 이벤트를 근거로 주문을 이행하지 마세요.

| Invoice | 의미 |
| --- | --- |
| pending | 결제 대기 중 |
| seen | 결제 감지됨, 확인 대기 중 |
| partial | 일부 입금됨. 프로젝트의 부분 결제 정책이 적용됩니다 |
| paid | 결제 수락됨 |
| underpaid | 부족 입금은 판단이 필요합니다 |
| overpaid | 초과 입금은 적용 정책에 따른 판단이 필요합니다 |
| late | 만료 후 결제는 판단이 필요합니다 |
| expired | 결제 기한 만료 |
| canceled | 청구서가 취소되었습니다. 기록은 계속 조회할 수 있습니다. |

`needs_decision`은 underpaid, overpaid 및 late에 있습니다. Account에서 해결하세요. 체인 재구성과 재포함은 새 상태 전환 및 새 `payment.revision`을 만들 수 있습니다. confirmed는 향후 변경이 없음을 무조건 보장하지 않습니다.

## SSE 스트림

SSE는 서버 통합과 실시간 표시용입니다. 전달이나 누락 이벤트 재생을 보장하지 않습니다. Bearer 헤더를 사용하는 서버 측 HTTP 클라이언트를 사용하세요. 표준 브라우저 EventSource는 이 헤더를 보낼 수 없습니다. 브라우저 코드나 쿼리 문자열에 API 키를 넣지 마세요.

메시지는 event: payment와 자체 StreamEvent 구조를 사용하며 webhook v1이나 REST Event와 다릅니다. 주석은 콜론으로 시작하고 하트비트는 약 20초마다 도착합니다. retry: 5000은 재연결 힌트입니다. 연결이 끊긴 후에는 events에서 조회 가능한 블록체인 이벤트 기록을 가져오세요.

[웹훅 이벤트](webhooks.md)

## API 버전

이 참조는 `v1`(릴리스 `1.1.3 27`)을 설명하며 2026-11-17에 갱신되었습니다. 새 기능을 사용하기 전에 `GET /v1/health`로 배포 버전을 확인하세요. 문서 버전은 배포를 확인하지 않습니다.

| 공개 API | 계약 |
| --- | --- |
| `https://api.cryptanio.com` | `/v1` |

안정적인 통합에는 `/v1`을 사용하세요. 버전 없는 경로는 환경의 현재 안정 계약을 선택하며, 알 수 없는 `/vN`은 `404`를 반환합니다. `X-API-Version`은 계약을, `X-Server-Version` 및 `health.version`는 제품 릴리스를 뜻하며 다른 API 계약이 아닙니다.

[OpenAPI 3.1 다운로드](https://cryptanio.com/openapi.json)
