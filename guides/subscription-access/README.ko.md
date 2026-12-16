# 청구서 결제 후 30일 이용 권한 부여하기

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[전체 가이드](../README.ko.md) · [access.mjs](access.mjs) · [access.test.mjs](access.test.mjs) · [Node.js SDK](../../clients/node/README.ko.md) · [Sandbox](../../docs/ko/sandbox.md)

독자가 30일 이용권에 0.01 ETH를 지불합니다. 애플리케이션이 결제된 청구서를 기준으로 만료일을 계산하며 지갑에서 자동으로 출금하지 않습니다. 샌드박스에서는 Pay와 Cryptanio의 기본 구독 기능을 사용할 수 없습니다.

## 로컬 실행

저장소 루트에서 명령을 실행하세요. Node.js 24 LTS에서는 추가 패키지가 필요 없습니다. 데모는 로컬 데이터를 사용하며 API 키 없이 실행됩니다.

```sh
node guides/subscription-access/access.mjs
node --test guides/subscription-access/access.test.mjs
```

첫 확인에서는 `granted`, 재확인에서는 `duplicate`가 반환됩니다. 예제에서 1월 1일에 결제한 이용권은 1월 31일 12:00 UTC까지 유효합니다. SQLite는 청구서마다 한 번만 기록합니다. 미리 갱신하면 기존 만료일에 30일을 더하고, 이미 만료됐다면 결제 시점부터 새 기간이 시작됩니다.

## Sandbox에서 테스트하기

샌드박스에서 이더리움 네트워크의 0.01 ETH 청구서를 만들고 이번 기간에 고유한 `reference`를 지정하세요. 결제 확인을 시뮬레이션하세요. 저장한 주문을 바탕으로 `CRYPTANIO_PROJECT_ID`, `CRYPTANIO_INVOICE_ID`, `CRYPTANIO_REFERENCE`를 설정하고 `CRYPTANIO_API_KEY`에는 `invoices` 읽기 권한이 있는 `ck_test_` 키를 저장하세요.

```sh
node guides/subscription-access/access.mjs --sandbox
```

명령은 청구서를 두 번 조회합니다. 상태는 `paid`여야 하며 별도 판단이 필요하지 않고 입금액 `paid`가 `amount_raw`와 정확히 일치해야 합니다. `hold`이면 연장하지 않습니다. 오류가 나면 주문, 금액, 서버의 UTC 시간을 확인하세요. 데모는 메모리에 저장합니다. 실제 앱에서는 영구 데이터베이스를 사용하고 서버에서 주문을 계정에 연결하세요.

**인증 정보는 서버에만 보관하세요. 테스트 주소로 자금을 보내지 마세요. Sandbox 알림이 실제 수신자에게 전달될 수 있습니다.**

[Cryptanio Wiki · 구독 요금을 암호화폐로 받는 방법](https://cryptanio.com/ko/wiki/crypto-subscription-payments/)
