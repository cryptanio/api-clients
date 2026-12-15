# 오류 및 안전한 재시도

[English](../errors.md) · [简体中文](../zh-CN/errors.md) · [Español](../es/errors.md) · [Português](../pt/errors.md) · [Deutsch](../de/errors.md) · [Français](../fr/errors.md) · [Русский](../ru/errors.md) · **한국어** · [日本語](../ja/errors.md)

[홈](../../README.ko.md) · [빠른 시작](quick-start.md) · [API 레퍼런스](api.md) · [예제](../../examples/README.ko.md)

```json
{"error":{"code":"forbidden","message":"this API key is read-only"}}
```

로직에는 HTTP 상태 및 error.code를, 진단에는 message를 사용하세요. 성공한 목록에는 data가 있고 단일 객체는 직접 반환됩니다. Health는 503 응답을 포함해 별도 status/version 형식을 사용합니다. 정확한 메시지 문구에 의존하지 마세요.

| HTTP | 작업 |
| --- | --- |
| 400 | JSON, 형식 및 매개변수를 수정하세요. 변경 없이 재시도하지 마세요. |
| 401 | 키, 만료, 일시 중지 및 취소 상태를 확인하세요. |
| 403 | 범위, 읽기/쓰기, 프로젝트, 서비스, IP 및 계정 인증을 확인하세요. |
| 404 | ID, 키 모드 및 접근 권한을 확인하세요. 제한에 따라 리소스가 숨겨질 수 있습니다. |
| 402 | Monitoring 감시 한도입니다. 요금제를 확인하세요. |
| 409 | 충돌, 비활성 서비스, 사용 중인 풀 또는 한도입니다. 코드를 확인하세요. |
| 429 | Retry-After를 준수하고 계정의 전체 요청 속도를 줄이세요 |
| 500 / 503 | 제한된 점진적 대기로 재시도하세요. 청구서 생성은 원래 Idempotency-Key만 사용하세요 |

청구서 생성과 시뮬레이션은 같은 본문과 같은 `Idempotency-Key`로 재시도하세요. 다른 쓰기 작업은 먼저 상태를 확인하세요.

[네트워크 및 한도](limits.md)
