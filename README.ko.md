<img src="assets/mark.svg" width="64" alt="">

# Cryptanio API 클라이언트

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

**서버를 [Cryptanio](https://cryptanio.com/ko/)에 연결해 암호화폐 결제를 받고 청구서를 발행하며 지갑 주소를 모니터링하세요.** 9개 클라이언트 모두 이벤트 스트림과 샌드박스 결제 시뮬레이션을 포함해 공개 REST API v1의 17개 작업을 모두 지원합니다.

[빠른 시작](docs/ko/quick-start.md) · [API 레퍼런스](docs/ko/api.md) · [OpenAPI](openapi/openapi.json) · [예제](examples/README.ko.md) · [연동 가이드](guides/README.ko.md) · [온라인 문서](https://cryptanio.com/ko/docs.html)

## 키 없이 첫 요청 보내기

저장소 루트에서 Python 3.10 이상으로 다음 명령을 실행하세요. 추가 패키지는 필요하지 않습니다.

```sh
python3 clients/python/health.py
```

클라이언트가 `GET /v1/health`를 호출하고 서비스 상태를 JSON으로 출력합니다. 결제를 시뮬레이션하기 전에 `capabilities`에 `sandbox_v1`이 있는지 확인하세요.

## 클라이언트 선택

언어별 가이드에서 클라이언트 설정과 동일한 서비스 상태 조회 방법을 확인할 수 있습니다.

| 클라이언트 | 요구 사항 |
| --- | --- |
| [Python](clients/python/README.ko.md) | Python 3.10+ |
| [Node.js](clients/node/README.ko.md) | Node.js 18+ |
| [TypeScript](clients/typescript/README.ko.md) | Node.js 24.3+ |
| [PHP](clients/php/README.ko.md) | PHP 8.1+, cURL |
| [Go](clients/go/README.ko.md) | Go 1.22+ |
| [Rust](clients/rust/README.ko.md) | Rust 2021, Cargo, reqwest 0.12, serde_json 1 |
| [Java](clients/java/README.ko.md) | JDK 17+, Gson |
| [C#](clients/csharp/README.ko.md) | .NET 10 |
| [Bash](clients/bash/README.ko.md) | Bash 3.2+, curl 8.4+, jq 1.6+ |

## 연동 가이드

각 가이드에는 인증 정보 없이 실행할 수 있는 예제와 로컬에서 반복할 수 있는 테스트가 있습니다.

- [Python과 Flask로 ETH 결제 받기](guides/python-crypto-payments/README.ko.md)
- [Telegram 봇으로 청구서 결제 테스트하기](guides/telegram-payment-bot/README.ko.md)
- [서명된 웹훅으로 주문을 한 번만 결제 처리하기](guides/webhook-order-confirmation/README.ko.md)

**[가이드 10개 모두 보기](guides/README.ko.md)**

## 결제 테스트

1. 필요한 권한을 갖춘 [테스트 키](docs/ko/authentication.md)를 만들고 서버에 보관하세요. Live와 Sandbox는 모두 `https://api.cryptanio.com/v1`을 사용합니다. `ck_test_…` 키는 Sandbox를, `ck_live_…` 키는 Live를 선택합니다.
2. [샌드박스](docs/ko/sandbox.md)에서 결제 수단을 지정해 청구서를 만드세요. `POST /v1/simulate`를 호출해 결제를 시뮬레이션하고 청구서 상태를 확인하세요. **테스트 주소로는 절대 송금하지 마세요.**
3. [웹훅 전달](docs/ko/webhooks.md)을 테스트하세요. 원본 요청 본문으로 서명을 검증하고 각 `event_id`는 한 번만 처리하세요.

## 실제 결제를 받기 전에

- **청구서 중복 발행을 방지하세요.** 요청을 보내기 전에 요청 본문과 `Idempotency-Key`를 저장하세요. 시간 초과가 발생하면 같은 본문과 키로 다시 요청하세요.
- **결제 정보를 그대로 유지하세요.** 금액은 문자열로 보관하세요. API가 `payment_route`를 반환하면 결제에 필요한 태그, 메모, 코멘트 또는 참조값을 받은 그대로 표시하세요.
- **서버에서 결제를 확인하세요.** 주문을 처리하기 전에 청구서 상태를 확인하세요. 구매자는 결제하지 않고도 결제 페이지에서 돌아올 수 있습니다.

## 연동 자료

[오류와 재시도](docs/ko/errors.md) · [사용 한도](docs/ko/limits.md) · [자주 묻는 질문](docs/ko/faq.md) · [AI 연동 가이드](ai/integration.ko.md) · [MCP](https://cryptanio.com/ko/mcp/)

[기여와 테스트](CONTRIBUTING.ko.md) · [보안](SECURITY.ko.md) · [변경 기록](CHANGELOG.ko.md) · [지원](https://cryptanio.com/ko/contact/)

© 2026 Cryptanio. 클라이언트 코드, 예제, 문서에는 [MIT 라이선스](LICENSE)가 적용됩니다. Cryptanio 서비스에는 [서비스 이용약관](https://cryptanio.com/ko/terms/)이 적용됩니다.
