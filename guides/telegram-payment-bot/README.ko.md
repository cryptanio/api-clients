# Telegram 봇으로 청구서 결제 테스트하기

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[가이드 목록](../README.ko.md) · [코드](bot.mjs) · [테스트](bot.test.mjs) · [인증](../../docs/ko/authentication.md) · [Sandbox](../../docs/ko/sandbox.md)

고객이 머그잔을 주문합니다. 봇은 0.01 ETH의 테스트 청구서를 발행하고 송금을 시뮬레이션한 다음 청구서 상태를 확인합니다. 지갑 주소를 보내거나 실제 돈을 받거나 상품을 발송하지 않습니다. Telegram 안에서 디지털 상품이나 서비스를 판매할 때는 [Telegram Stars](https://core.telegram.org/bots/payments-stars)를 사용해야 합니다.

## 오프라인에서 대화 흐름 확인하기

저장소 루트에서 Node.js 24로 다음 명령을 실행하세요. 추가 패키지나 계정, 인증 정보는 필요하지 않습니다. 데모에서는 두 서비스의 응답을 모의로 생성합니다. 테스트에서는 로컬 HTTP 서버를 통해 Node.js 클라이언트도 검증합니다.

```sh
node guides/telegram-payment-bot/bot.mjs
node --test guides/telegram-payment-bot/bot.test.mjs
```

`/invoice`를 실행하면 `pending`이, `/simulate`를 실행하면 `paid`가 표시됩니다. 예시 데이터로 진행하므로 Telegram에 메시지를 보내지 않습니다.

## Telegram 없이 샌드박스에서 청구서 만들기

이 단계는 Cryptanio에 데이터를 기록합니다. 샌드박스에 설정된 수신자에게 실제 알림이 전송될 수 있습니다. 결제 수락 프로젝트에 이더리움 테스트 주소를 추가하고 서버에 다음 환경 변수를 설정하세요.

- `CRYPTANIO_API_KEY` — 쓰기 권한과 `invoices`, `simulation` 권한이 있는 `ck_test_…` 키입니다.
- `CRYPTANIO_PROJECT_ID` — 프로젝트 ID입니다.
- `CRYPTANIO_ORDER_REF` — `mug-42`와 같은 고유 주문 번호입니다. 영문자, 숫자, 밑줄, 하이픈을 조합해 1–80자로 지정합니다.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox
```

스크립트는 `sandbox_v1` 지원 여부를 확인하고 청구서를 생성합니다. 결제 대기 중이면 결제 확인을 시뮬레이션한 뒤 API로 최신 상태를 조회합니다. 계정에서 청구서를 확인하세요. 새 주문에는 새 주문 번호를 사용하세요.

## 비공개 채팅 하나만 연결하기

이 명령은 Telegram에 접속해 실제로 답장을 보냅니다. 전용 테스트 봇을 사용하고 활성화된 Telegram 웹훅이나 메시지를 읽는 다른 프로그램이 없는지 확인하세요. 봇 토큰은 `TELEGRAM_BOT_TOKEN`에, 본인의 숫자 사용자 ID는 `TELEGRAM_USER_ID`에 저장하세요. 채팅이나 로그에는 토큰과 API 키를 남기지 마세요.

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox --telegram
```

`/start`, `/invoice`, `/simulate`, `/status`를 차례로 보내세요. 봇은 [getUpdates](https://core.telegram.org/bots/api#getupdates)로 메시지를 받고 발신자와 비공개 채팅 ID를 모두 확인합니다. 전달된 메시지, 그룹 메시지, 실행 전에 보낸 명령은 무시합니다. Ctrl+C를 누르면 종료됩니다.

## 응답이 오지 않는 경우

프로젝트, 주문 번호, 허용된 사용자를 그대로 두고 다시 시작하세요. `/invoice`를 보내면 기존 청구서를 다시 불러옵니다. 봇은 청구서 생성과 결제 시뮬레이션에 서로 다른 작업 키를 사용하며, 재시도할 때는 같은 키를 생성합니다. 주문 번호를 바꾸면 청구서가 하나 더 만들어질 수 있습니다. 프로세스가 중단되면 권한, 요청 한도, Telegram 중복 연결을 확인하세요. `review` 상태에서는 수동 확인이 필요합니다. 이 예제는 주문 하나만 처리하며 Live 키는 거부합니다.

[Cryptanio Wiki · Telegram 봇에서 암호화폐 결제 받는 방법](https://cryptanio.com/ko/wiki/crypto-payments-telegram-bot/)
