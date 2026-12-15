# 인보이스 만료 전후 결제 테스트하기

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[전체 가이드](../README.ko.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API 참조](../../docs/ko/api.md)

주문 시스템이 기한 내 결제와 지연 결제를 어떻게 처리하는지 확인합니다. 시나리오마다 금액이 고정된 별도의 인보이스를 사용합니다. 시뮬레이션으로 블록체인 거래가 발생하지는 않습니다.

## 로컬 실행

Node.js 18 이상을 사용하세요. 저장소 루트에서 두 명령을 실행합니다. 데모와 테스트에는 별도 패키지나 API 키, 네트워크 연결이 필요하지 않습니다.

```sh
node guides/sandbox-payments/main.mjs
node --test guides/sandbox-payments/main.test.mjs
```

인보이스 `301`은 `seen`에서 `paid`로 바뀝니다. 인보이스 `302`의 결과는 `current_status: "late"`와 `needs_decision: true`입니다. 이는 데모 결과이며 실제 프로젝트에서는 지연 결제 수락 정책에 따라 달라집니다.

## 코드 작동 방식

`createInvoice` 호출 후 프로젝트, 인보이스 ID, `sandbox` 표시를 확인합니다. `payment.pending`으로 `simulate`를 호출하고 응답의 `transaction_id`를 저장합니다. 이 결제를 확정할 때는 `payment.confirmed`에 같은 ID를 전달하세요. ID를 생략하면 별도의 결제가 시작됩니다.

쓰기 작업마다 실행 ID, 시나리오와 단계를 조합해 서로 다른 `Idempotency-Key`를 만듭니다. 재시도 시 `replayed: true`와 함께 이전 응답이 반환될 수 있습니다. 마지막으로 `getInvoice`를 별도 호출해 현재 상태를 확인합니다.

## Sandbox에서 테스트

`CRYPTANIO_API_KEY`는 서버에 보관하세요. 이 예제는 `ck_test_…` 키만 허용합니다. `GET /v1/health` 응답에 `sandbox_v1`이 있는지 확인한 후에만 키를 전송합니다.

키에 쓰기 권한과 `invoices` 및 `simulation` 권한을 부여합니다. 테스트 주소가 있는 결제 수신 프로젝트를 선택하세요. `CRYPTANIO_PROJECT_ID`와 네트워크 코드 `CRYPTANIO_CHAIN`(예: `ethereum`), 금액 `CRYPTANIO_AMOUNT`를 설정합니다. 금액은 네트워크 기본 코인 단위로 `0.01`처럼 문자열로 지정합니다.

실행 전 이 값들과 고유한 `CRYPTANIO_RUN_ID`를 저장하세요. ID는 영문자, 숫자, 하이픈, 밑줄로 구성한 16~60자입니다. 다음 명령으로 인보이스를 생성하고 결제의 두 단계를 시뮬레이션합니다.

```sh
node guides/sandbox-payments/main.mjs --sandbox
```

지연 결제를 테스트하려면 새로운 실행 ID를 저장한 뒤 `node guides/sandbox-payments/main.mjs --sandbox late`를 실행하세요. 별도의 인보이스를 생성하고 시간이나 이벤트 유형을 지정하지 않은 채 `action: "late"`를 전송합니다. `current_status`를 확인하세요. `needs_decision`이 `true`이면 계정에서 인보이스를 검토하세요.

**테스트 주소로 실제 자금을 보내지 마세요. Sandbox 알림도 실제 수신자에게 전달될 수 있습니다.**

## 제한 사항과 문제 해결

시간이 초과되면 저장해 둔 값과 실행 ID로 같은 명령을 다시 실행하세요. ID를 바꾸면 인보이스가 하나 더 생성될 수 있습니다. HTTP `409`가 발생하면 원래 요청과 사용 가능한 주소를 확인하세요. `429`이면 `Retry-After`에 지정된 시간만큼 기다리세요. 예제는 상품을 발송하지 않습니다. Sandbox에서는 대화형 결제 페이지와 구독을 지원하지 않습니다.

[인증](../../docs/ko/authentication.md) · [Sandbox](../../docs/ko/sandbox.md) · [오류 및 재시도](../../docs/ko/errors.md)

[Cryptanio Wiki · 암호화폐를 보냈는데 주문이 미결제 상태인 이유](https://cryptanio.com/ko/wiki/crypto-payment-order-unpaid/)
