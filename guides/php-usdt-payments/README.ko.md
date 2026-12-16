# PHP로 이더리움 네트워크에서 USDT 결제 받기

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[실습 가이드](../README.ko.md) · [API 참조](../../docs/ko/api.md) · [인증](../../docs/ko/authentication.md) · [Sandbox](../../docs/ko/sandbox.md) · [오류 처리](../../docs/ko/errors.md)

사진 인화 비용 `12.50 USDT`를 청구합니다. 이더리움의 ERC-20 토큰을 예로 들어 인보이스 금액이 주문 가격과 조금 다를 수 있는 이유와 PHP에서 두 금액을 확인하는 방법을 살펴봅니다.

[public/index.php](public/index.php) · [checkout.php](checkout.php) · [PHP SDK](../../clients/php/README.ko.md) · [로컬 테스트](test_checkout.py)

## 키 없이 결제 흐름 확인하기

PHP 8.1 이상에서 cURL과 세션을 활성화하세요. 테스트에는 Python 3.10 이상의 표준 라이브러리도 필요합니다. 저장소 루트에서 다음 명령을 실행하세요. `-t`로 브라우저에 `public` 디렉터리만 공개합니다. SDK와 서버 처리 코드는 그 밖에 둡니다. 키나 외부 API 연결은 필요하지 않습니다.

```sh
python3 guides/php-usdt-payments/test_checkout.py
CRYPTANIO_MODE=demo php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

`http://127.0.0.1:8052/`을 엽니다. **Create test invoice**를 누르면 상태가 `pending`으로 바뀝니다. **Simulate payment**를 누르고 **Check status**를 눌러도 `paid` 상태가 유지됩니다. 로컬에서 실행하는 시뮬레이션이므로 실제 송금이나 상품 배송은 일어나지 않습니다.

## 서버에서 인보이스를 확인하는 방법

폼은 작업 이름과 위조 요청 방지 토큰을 보냅니다. PHP는 검증한 인보이스 정보를 세션에 저장합니다. 데모에서 `asked`는 `12.5`이고 `amount`는 `12.500001`입니다. 최소 단위 하나의 차이로 두 인보이스를 구분할 수 있습니다. 다시 시도하려면 세션 쿠키를 삭제하세요.

Sandbox에서는 키를 사용하기 전에 `GET /v1/health` 응답에 `sandbox_v1`이 있는지 확인합니다. SDK는 `POST /v1/invoices`로 인보이스를 생성합니다. **Check status**를 누르면 저장된 ID로 `GET /v1/invoices/{id}`를 호출합니다. 브라우저에서는 금액을 바꾸거나 주문을 결제 완료 상태로 변경할 수 없습니다.

`units()`는 부동 소수점 연산 없이 소수 부분을 여섯 자리까지 0으로 채웁니다. 데모 인보이스의 금액을 최소 단위로 표시하면 `12500001`입니다. `verifyInvoice()`는 `asked`를 주문 가격과 대조하고 `amount_raw`를 확인한 뒤, 상태를 새로 조회할 때 원래 인보이스 금액과도 비교합니다. 네트워크에 따라 소수 자릿수가 달라질 수 있습니다.

서버는 인보이스 ID, 프로젝트, 주문 번호, 네트워크, 자산과 `sandbox: true` 표시를 확인합니다. 상태가 `paid`여도 최소 단위로 표시된 실제 입금액 `paid`가 `amount_raw`와 일치할 때만 결제 완료로 판단합니다. 부분 결제, 기한이 지난 결제, 초과 결제는 별도로 확인하세요. 인보이스 금액이 주문 가격보다 적거나 결제에 `needs_decision` 표시가 있으면 확인에 실패합니다.

## Sandbox 연결하기

`Ctrl+C`로 데모를 중지하세요. Sandbox에서 USDT 결제를 위한 이더리움 테스트 주소가 있는 결제 프로젝트를 선택합니다. 다음 환경 변수는 서버에서만 설정하세요. 소스 코드, URL, 셸 기록에 인증 정보를 남기지 마세요.

- `CRYPTANIO_API_KEY` — 해당 프로젝트의 인보이스를 조회하고 생성할 권한이 있는 `ck_test_…` 키입니다. Live 키는 거부됩니다.
- `CRYPTANIO_PROJECT_ID` — Sandbox 프로젝트 ID를 문자열로 지정합니다.
- `CRYPTANIO_IDEMPOTENCY_KEY` — 주문마다 고유한 작업 키입니다. 영문자, 숫자, 하이픈, 밑줄을 사용해 16자에서 80자 사이로 만드세요. 첫 시도 전에 요청과 함께 저장하고 새 주문에는 다른 키를 사용하세요.

Sandbox 모드를 명시적으로 활성화하고 서버를 다시 시작합니다.

```sh
CRYPTANIO_MODE=sandbox php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

**Create test invoice**를 누르세요. Sandbox 계정에서 ID로 인보이스를 찾고 인보이스 금액 전액이 입금된 것으로 결제 확정을 시뮬레이션합니다. 페이지로 돌아가 **Check status**를 누릅니다. 앱은 송금할 주소를 표시하지 않습니다. **실제로 송금하지 마세요.** Sandbox에 설정된 수신처에는 실제 알림이 전송될 수 있습니다.

## 문제 해결

폼을 제출했을 때 `403` 또는 `409`가 반환되면 페이지를 새로고침하세요. `502` 또는 `unverified`가 표시되면 계정에서 프로젝트, 권한, 테스트 주소, 인보이스를 확인합니다. 생성 응답을 받지 못했다면 원래 작업 키로 같은 요청을 다시 보내세요. 시간 초과만으로 처리 결과를 알 수는 없습니다.

이 개발 서버는 로컬에서 주문 한 건을 처리하는 데만 사용하세요. 실제 상점에서는 사용자 인증, 주문의 영구 저장, 중복 배송을 방지할 원자적 트랜잭션이 필요합니다. Sandbox 결과로 실제 입금을 증명할 수 없습니다.

[Cryptanio Wiki · 웹사이트에서 USDT 결제를 받는 방법](https://cryptanio.com/ko/wiki/accept-usdt-payments-website/)
