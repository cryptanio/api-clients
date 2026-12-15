# 장바구니에서 USDT 청구서 만들기

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[전체 가이드](../README.ko.md) · [shop.mjs](shop.mjs) · [shop.test.mjs](shop.test.mjs) · [Node.js SDK](../../clients/node/README.ko.md) · [Sandbox](../../docs/ko/sandbox.md)

구매자가 12.95 USDT짜리 포스터 두 장과 2.05 USDT짜리 엽서 한 장을 고릅니다. 서버는 상품 코드와 수량만 읽고 중복 항목을 거부합니다. 가격은 서버 카탈로그에서 가져와 0.01 USDT 단위로 합산합니다.

## 로컬 실행

저장소 루트에서 명령을 실행하세요. Node.js 24 LTS에서는 추가 패키지가 필요 없습니다. 데모는 로컬 데이터를 사용하며 API 키 없이 실행됩니다.

```sh
node guides/shopping-cart/shop.mjs
node --test guides/shopping-cart/shop.test.mjs
```

두 행의 주문 총액은 모두 `27.95`입니다. 구매자에게는 `toSend` 값인 `27.950001`을 표시하세요. Cryptanio는 청구서를 구분하기 위해 결제 금액을 조정할 수 있습니다. `asked`는 주문 금액과, `paid`는 `amount_raw`와 비교하세요. 두 번째 행에서만 배송을 승인합니다. 데모는 상품을 발송하지 않습니다.

## Sandbox에서 테스트하기

장바구니 내용과 고유한 `CRYPTANIO_IDEMPOTENCY_KEY`를 저장하세요. 키는 영문자, 숫자, 하이픈, 밑줄로 이루어진 16~80자 문자열입니다. `CRYPTANIO_PROJECT_ID`와 `CRYPTANIO_API_KEY`를 설정하고 `invoices` 생성 및 조회 권한이 있는 `ck_test_` 키를 사용하세요. 테스트 프로젝트에서 Ethereum의 USDT를 활성화하세요.

```sh
node guides/shopping-cart/shop.mjs --sandbox
```

명령은 테스트 청구서를 만들고 현재 상태를 조회합니다. 계정에서 결제를 시뮬레이션하세요. 시간 초과 시 기존 요청을 같은 키로 다시 보내세요. 이후 조회를 위해 청구서 ID를 저장하세요. 장바구니가 바뀌면 새 주문과 키를 사용하세요. 정보가 다르거나 `needs_decision`이 설정되면 자동 배송이 중지됩니다.

**인증 정보는 서버에만 보관하세요. 테스트 주소로 자금을 보내지 마세요. Sandbox 알림이 실제 수신자에게 전달될 수 있습니다.**

[Cryptanio Wiki · 내 웹사이트에서 암호화폐 결제를 받는 방법](https://cryptanio.com/ko/wiki/websaiteu-amhwahapye-gyeolje/)
