# 서명된 웹훅으로 주문을 한 번만 결제 처리하기

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[가이드 목록](../README.ko.md) · [코드](server.mjs) · [테스트](server.test.mjs) · [인증](../../docs/ko/authentication.md) · [Sandbox](../../docs/ko/sandbox.md) · [웹훅](../../docs/ko/webhooks.md) · [서명 검증](../../examples/webhooks/webhook-node.mjs)

온라인 상점에 같은 결제 알림이 두 번 도착합니다. 서버는 서명과 최신 청구서 상태를 확인한 뒤 SQLite에 테스트 입금 내역을 한 번만 기록합니다. 미리 지정한 샌드박스 주문 하나만 처리합니다. 실제 잔액은 바뀌지 않고 상품도 발송되지 않습니다.

## 중복 요청과 변경된 요청 테스트하기

저장소 루트에서 Node.js 24와 내장 모듈 `node:sqlite`를 사용해 실행하세요. 추가 패키지와 키는 필요하지 않습니다. 데모는 메모리에서 실행되며 테스트는 로컬 포트에서 HTTP 요청을 받는 과정까지 확인합니다.

```sh
node guides/webhook-order-confirmation/server.mjs
node --test guides/webhook-order-confirmation/server.test.mjs
```

결과는 `200 credited`, `200 duplicate`, `401 invalid`, `Sandbox credits: 1` 순서로 표시됩니다. 서명한 본문에 공백 하나만 추가해도 서명 검증에 실패합니다.

## 샌드박스 연결하기

1. 결제 수락 프로젝트에서 고유한 `reference`를 지정해 테스트 청구서를 만드세요. 프로젝트 ID, 청구서 ID, 주문 번호를 서버에 저장하세요. 구매자가 돌아오는 브라우저의 URL에서 이 값을 가져오지 마세요.
2. 해당 프로젝트에 샌드박스 전용 웹훅을 설정하세요. 443번 포트의 공개 HTTPS 주소를 사용하고, `POST /webhook`을 `127.0.0.1:8787`로 전달하세요. 본문과 서명 관련 헤더는 변경하지 마세요. 등록 시 표시되는 웹훅 비밀 키를 저장하세요.
3. 저장한 주문을 기준으로 `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID`, `CRYPTANIO_ORDER_REF`를 설정하세요. 각 값은 영문자, 숫자, 밑줄, 하이픈을 조합해 1–80자로 지정합니다. `CRYPTANIO_API_KEY`에는 청구서 읽기 권한이 있는 `ck_test_…` 키를, `CRYPTANIO_WEBHOOK_SECRET`에는 웹훅 비밀 키를 저장하세요.
4. `CRYPTANIO_ORDER_DB`에 전용 SQLite 파일의 절대 경로를 지정하세요. 저장소 밖에서 애플리케이션이 쓸 수 있는 비공개 디렉터리를 사용하세요.

```sh
node guides/webhook-order-confirmation/server.mjs --sandbox
```

`Listening`이 표시되면 계정에서 해당 청구서의 결제 확인을 시뮬레이션하세요. 설정한 수신자에게 실제 테스트 메시지가 전송될 수 있습니다. 같은 웹훅을 다시 보내고 `sandbox_credits` 테이블에 여전히 한 행만 있는지 확인하세요. 재시작할 때도 같은 데이터베이스 파일을 사용하세요. Ctrl+C로 종료합니다.

## 서버에서 확인하는 항목

서명 대상은 타임스탬프와 본문의 원본 바이트입니다. 최대 300초의 시간 차이와 최대 64 KiB의 본문을 허용합니다. 지정한 프로젝트와 청구서의 입금 이벤트 `payment.confirmed`에 대해서만 API를 호출합니다. 주문 번호가 저장된 값과 일치해야 합니다. 샌드박스 청구서의 상태가 `paid`이고 별도 결정이 필요하지 않아야 입금을 기록합니다.

이벤트와 입금 내역을 한 번에 삽입합니다. 프로젝트 내에서 이벤트, 청구서, 주문 각각에 고유성 제약 조건이 적용되므로 동시에 알림이 와도 중복 입금 처리되지 않습니다.

## 응답 해석하기

- `401` — 비밀 키, 서버 시간, 본문 원본이 유지됐는지 확인하세요. `413`은 본문이 너무 크다는 뜻입니다.
- `204` — 이 시나리오와 무관한 이벤트를 무시했습니다. `409`는 청구서 정보가 일치하지 않는다는 뜻입니다.
- `200 review` — 청구서를 직접 확인하세요. `503`은 API 또는 데이터베이스 오류이며 다시 전송할 수 있습니다.

이 예제는 결제 확인만 처리합니다. 상품 발송을 자동화하기 전에 거래 롤백과 부분 결제를 별도로 대조하는 절차를 마련하세요.

[Cryptanio Wiki · webhook으로 주문 결제를 자동 확인하는 방법](https://cryptanio.com/ko/wiki/webhook-jumun-gyeolje-hwagin/)
