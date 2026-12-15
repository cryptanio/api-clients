# 웹훅 이벤트

[English](../webhooks.md) · [简体中文](../zh-CN/webhooks.md) · [Español](../es/webhooks.md) · [Português](../pt/webhooks.md) · [Deutsch](../de/webhooks.md) · [Français](../fr/webhooks.md) · [Русский](../ru/webhooks.md) · **한국어** · [日本語](../ja/webhooks.md)

[홈](../../README.ko.md) · [빠른 시작](quick-start.md) · [API 레퍼런스](api.md) · [예제](../../examples/README.ko.md)

## 서명 검증

JSON 분석 전에 공백과 줄바꿈을 포함한 원본 본문 바이트로 HMAC을 검증하세요. 시간 검사는 재생 공격을 제한하지만 영구적인 event_id 중복 제거를 대체하지 않습니다. 예시는 64자 16진수 서명과 서버 시간 기준 300초 이내의 타임스탬프만 허용합니다. 해당 웹훅 대상의 비밀 값을 사용하세요.

[Node.js](../../examples/webhooks/webhook-node.mjs) · [Go](../../examples/webhooks/webhook-go.go)

전달은 최소 한 번 방식이므로 이벤트가 여러 번 도착할 수 있습니다. 서명 확인 후 연동 내에서 `event_id`을 기준으로 중복을 제거하세요. 처리 기록과 비즈니스 변경을 하나의 데이터베이스 트랜잭션에 저장하세요. tx_id/address/asset 키는 서로 다른 상태 변화, 방향 및 프로젝트를 합치므로 event_id를 대신할 수 없습니다.

서명된 본문에서 `event_type`과 `event_id`을 읽으세요. X-Event-Type/X-Event-Id 헤더는 HMAC에 포함되지 않으므로 사용할 경우 본문과 비교하세요. 결제 갱신 시 project_id, direction 및 payment.revision을 고려하세요. 전송 순서를 가정하지 마세요. 알 수 없는 유형은 안전하게 무시하되 진단을 위해 보관하세요.

| 계열 | 본문 |
| --- | --- |
| payment.pending / confirmed / rolled_back | 입금 |
| debit.pending / confirmed / rolled_back | 출금 결제 |
| contract.approval / owner_added / owner_removed / threshold_changed / permissions_changed | contract |
| contract.rolled_back | contract |
| asset.unexpected | contract. 해당 자산은 수락된 결제로 적립되지 않습니다 |
| account.notice / account.notification / treasury.alarm / subscription.notice | notice.subject, notice.text |
| webhook.test | 결제 없는 제어 이벤트 |

`schema_version: v1`에는 이벤트 유형에 따라 payment, contract 또는 notice가 포함되며 webhook.test에는 없습니다. ID와 금액은 문자열입니다. amount_raw는 최소 단위, amount는 십진수 표현입니다. 네트워크와 자산은 chains로 확인하세요. 전체 객체 스키마는 [OpenAPI](https://cryptanio.com/openapi.json)에 있습니다.

| 헤더 | 의미 |
| --- | --- |
| X-Timestamp | 서명 시점의 Unix 초 |
| X-Signature | hex HMAC-SHA256(timestamp + '.' + raw body) |
| X-Event-Id / X-Event-Type | 서명된 본문과 비교하세요. |
| X-Attempt | 1부터 시작하는 시도 번호 |

이벤트를 영구적으로 수락한 뒤 `2xx`을 반환하세요. 시도 제한 시간은 10초입니다. 네트워크 실패, 408, 425, 429 및 5xx는 최대 24시간 재시도하며, 대기 시간은 2초부터 15분까지 무작위 편차를 적용합니다. Retry-After를 준수합니다. 리디렉션은 따르지 않습니다. 다른 3xx/4xx는 전송을 종료하고 410은 대상과 대기열을 폐기합니다.

## 웹훅 엔드포인트

특정 프로젝트에 포트 443의 공개 HTTPS URL을 추가하세요. URL의 자격 증명, 프래그먼트, 리디렉션과 비공개 목적지는 허용되지 않습니다. 계정당 최대 20개 엔드포인트를 사용할 수 있습니다. 각각 별도 비밀 값이 있으며 최초 생성 시에만 반환되므로 서버에 저장하세요.

[Sandbox](sandbox.md)
