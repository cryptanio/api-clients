# 네트워크 및 한도

[English](../limits.md) · [简体中文](../zh-CN/limits.md) · [Español](../es/limits.md) · [Português](../pt/limits.md) · [Deutsch](../de/limits.md) · [Français](../fr/limits.md) · [Русский](../ru/limits.md) · **한국어** · [日本語](../ja/limits.md)

[홈](../../README.ko.md) · [빠른 시작](quick-start.md) · [API 레퍼런스](api.md) · [예제](../../examples/README.ko.md)

선택한 API 호스트의 chains로 네트워크, 자산, 기능 및 확인 카탈로그를 조회하세요. 일반 카탈로그에 있다고 해서 해당 환경에서 활성화되거나 모든 작업을 지원하는 것은 아닙니다. 서비스 사용량 한도와 예산은 Account에서, 가격은 요금 페이지에서 확인하세요.

인증된 REST 한도는 유료 서비스가 없으면 초당 10개, 있으면 50개이며 순간 허용량은 20/100입니다. Live 키는 이 한도를 공유합니다. Sandbox는 초당 2개와 순간 허용 4개의 별도 한도가 있습니다. 초과 시 Retry-After와 함께 429를 반환합니다. 서비스 할당량과 API 한도는 별개입니다.

[서비스 요금 및 한도](https://cryptanio.com/ko/pricing/)

[GET /v1/health API 상태 조회](https://cryptanio.com/ko/docs/reference/get-health/) [GET /v1/chains 네트워크 목록](https://cryptanio.com/ko/docs/reference/list-chains/)

[Sandbox](sandbox.md)

[오류 및 안전한 재시도](errors.md)
