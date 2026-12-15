# 인증

[English](../authentication.md) · [简体中文](../zh-CN/authentication.md) · [Español](../es/authentication.md) · [Português](../pt/authentication.md) · [Deutsch](../de/authentication.md) · [Français](../fr/authentication.md) · [Русский](../ru/authentication.md) · **한국어** · [日本語](../ja/authentication.md)

[홈](../../README.ko.md) · [빠른 시작](quick-start.md) · [API 레퍼런스](api.md) · [예제](../../examples/README.ko.md)

서버에서 `Authorization: Bearer <API_KEY>`을 보내세요. [Account → API keys](https://account.cryptanio.com/api-keys)에서 필요한 프로젝트와 작업으로 제한된 Live 또는 Sandbox 키를 만드세요. 통합 테스트에는 Sandbox를 사용하세요.

키에는 읽기 전용, 특정 작업, 프로젝트나 서비스 하나, 특정 IP/CIDR 범위의 접근을 허용할 수 있습니다. 만료, 일시 중지와 취소도 접근에 영향을 줍니다. 키를 교체하려면 적절한 제한으로 새 키를 만들고 연동을 전환한 뒤 기존 키를 취소하세요. 키를 브라우저 코드, 모바일 앱이나 URL에 넣지 마세요.

| 범위 | 목적 |
| --- | --- |
| `watches` | Monitoring |
| `events` | 이벤트 및 결제 |
| `invoices` | Payments 청구서 |
| `webhooks` | 웹훅 엔드포인트 |
| `stream` | SSE |
| `simulation` | Sandbox 결제 시뮬레이션 |

제한은 서로 대체하지 않고 함께 적용됩니다. `401`은 키가 수락되지 않았음을 뜻합니다. `403`은 권한 부족이나 허용되지 않은 IP를 뜻할 수 있습니다. 접근 불가능한 리소스는 `404`를 반환할 수 있습니다. [오류 및 재시도](https://cryptanio.com/ko/docs.html#errors)를 확인하세요.

보고서, 로그, 스크린샷에서 키, 웹훅 비밀값, 구매자 링크, 계정 및 거래 정보를 제거하세요. 노출된 키는 즉시 폐기하세요.

[보안](../../SECURITY.ko.md)
