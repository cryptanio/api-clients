# AI 도우미를 위한 연동 가이드

[English](integration.md) · [简体中文](integration.zh-CN.md) · [Español](integration.es.md) · [Português](integration.pt.md) · [Deutsch](integration.de.md) · [Français](integration.fr.md) · [Русский](integration.ru.md) · **한국어** · [日本語](integration.ja.md)

[홈](../README.ko.md) · [빠른 시작](../docs/ko/quick-start.md) · [API 레퍼런스](../docs/ko/api.md) · [예제](../examples/README.ko.md)

서버 애플리케이션에 Cryptanio를 연동할 때 이 지침을 따르세요.

먼저 읽기 전용 호출을 사용하세요. 리소스를 만들거나 변경하기 전에 명시적인 허가를 받고 채팅으로 키를 요청하지 마세요.

[OpenAPI 3.1](../openapi/openapi.json) · [Docs](https://cryptanio.com/ko/docs.md) · [llms.txt](https://cryptanio.com/docs/llms.txt) · [MCP](https://cryptanio.com/ko/mcp/)

## 인증

서버에서 `Authorization: Bearer <API_KEY>`을 보내세요. [Account → API keys](https://account.cryptanio.com/api-keys)에서 필요한 프로젝트와 작업으로 제한된 Live 또는 Sandbox 키를 만드세요. 통합 테스트에는 Sandbox를 사용하세요.

Live와 Sandbox는 동일한 API 주소와 v1 계약을 사용합니다. 테스트 키는 격리된 테스트 데이터를 선택합니다. 응답 헤더 X-Cryptanio-Mode가 모드를 표시합니다. 먼저 health.capabilities에서 sandbox_v1을 확인하세요. 문서 버전은 배포를 증명하지 않습니다.

## Payments 청구서

청구서 생성과 시뮬레이션은 같은 본문과 같은 `Idempotency-Key`로 재시도하세요. 다른 쓰기 작업은 먼저 상태를 확인하세요.

구매자가 결제 방법을 고르는 경우 청구서 생성 시 반환된 `checkout_url`을 그대로 보내세요. 이후 조회로 받은 링크는 읽기 전용입니다.

API나 서명을 검증한 웹훅으로 청구서를 확인하세요. 상품을 제공하기 전에 주문과 결제 정보를 대조하세요.

구매자에게 반환된 네트워크, 자산, 주소, `amount`, 만료 시간을 표시하세요. `payment_route`이 있으면 해당 `kind`와 정확한 문자열 `value`도 전달하세요. destination_tag, memo, comment 또는 reference는 이 인보이스에 결제를 연결하는 데 필수입니다. 주문의 `reference` 필드는 별개입니다.

## 서명 검증

JSON 분석 전에 공백과 줄바꿈을 포함한 원본 본문 바이트로 HMAC을 검증하세요. 시간 검사는 재생 공격을 제한하지만 영구적인 event_id 중복 제거를 대체하지 않습니다. 예시는 64자 16진수 서명과 서버 시간 기준 300초 이내의 타임스탬프만 허용합니다. 해당 웹훅 대상의 비밀 값을 사용하세요.

전달은 최소 한 번 방식이므로 이벤트가 여러 번 도착할 수 있습니다. 서명 확인 후 연동 내에서 `event_id`을 기준으로 중복을 제거하세요. 처리 기록과 비즈니스 변경을 하나의 데이터베이스 트랜잭션에 저장하세요. tx_id/address/asset 키는 서로 다른 상태 변화, 방향 및 프로젝트를 합치므로 event_id를 대신할 수 없습니다.

[인증](../docs/ko/authentication.md) · [Sandbox](../docs/ko/sandbox.md) · [오류 및 안전한 재시도](../docs/ko/errors.md) · [네트워크 및 한도](../docs/ko/limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
