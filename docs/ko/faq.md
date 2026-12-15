# 자주 묻는 질문

[English](../faq.md) · [简体中文](../zh-CN/faq.md) · [Español](../es/faq.md) · [Português](../pt/faq.md) · [Deutsch](../de/faq.md) · [Français](../fr/faq.md) · [Русский](../ru/faq.md) · **한국어** · [日本語](../ja/faq.md)

[홈](../../README.ko.md) · [빠른 시작](quick-start.md) · [API 레퍼런스](api.md) · [예제](../../examples/README.ko.md)

## 계정 없이 사용해 볼 수 있나요?

상태와 지원 네트워크는 공개되어 있습니다. 결제 시뮬레이션에는 테스트 키가 필요합니다.

## 어떤 결제 링크를 보내야 하나요?

구매자가 결제 방법을 고르는 경우 청구서 생성 시 반환된 `checkout_url`을 그대로 보내세요. 이후 조회로 받은 링크는 읽기 전용입니다.

## 구매자가 결제 페이지에서 돌아오면 결제가 완료된 건가요?

API나 서명을 검증한 웹훅으로 청구서를 확인하세요. 상품을 제공하기 전에 주문과 결제 정보를 대조하세요.

## 시간 초과 후 재시도해도 되나요?

청구서 생성과 시뮬레이션은 같은 본문과 같은 `Idempotency-Key`로 재시도하세요. 다른 쓰기 작업은 먼저 상태를 확인하세요.

[인증](authentication.md) · [Sandbox](sandbox.md) · [오류 및 안전한 재시도](errors.md) · [네트워크 및 한도](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
