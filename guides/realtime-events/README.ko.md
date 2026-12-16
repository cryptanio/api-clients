# 결제 이벤트를 실시간으로 표시하기

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[전체 가이드](../README.ko.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API 참조](../../docs/ko/api.md)

대시보드 서버를 Server-Sent Events(SSE) 방식으로 `GET /v1/stream`에 연결합니다. 예제는 이벤트 ID와 유형만 출력합니다. 브라우저 코드나 URL에 Bearer 키를 넣지 마세요.

## 로컬 실행

Node.js 18 이상을 사용하세요. 저장소 루트에서 두 명령을 실행합니다. 데모와 테스트에는 별도 패키지나 API 키, 네트워크 연결이 필요하지 않습니다.

```sh
node guides/realtime-events/main.mjs
node --test guides/realtime-events/main.test.mjs
```

데모는 이벤트 `201`의 `payment.pending`, 이벤트 `202`의 `payment.confirmed`, 마지막으로 `{"received":2}`를 출력합니다. UTF-8 문자 하나를 의도적으로 두 데이터 조각에 나눠 담았습니다.

## 코드 작동 방식

`streamEvents()`는 바이트를 반환합니다. 한 조각에 문자 일부만 들어오거나 여러 메시지가 함께 들어올 수 있습니다. `consume`은 동일한 `TextDecoder`를 유지하면서 LF, CR, CRLF 줄바꿈을 인식하고 여러 `data:` 줄을 줄바꿈 문자로 연결합니다. 빈 줄이 있어야 레코드가 끝납니다.

파서는 연결 유지용 주석을 건너뛰고 `event: payment` 메시지에서 JSON을 읽습니다. 데이터 형식은 `StreamEvent`입니다. `payment` 객체가 없을 수도 있으므로 변경 내용은 `event_type`으로 확인하세요.

## Sandbox에서 테스트

`CRYPTANIO_API_KEY`는 서버에 보관하세요. 이 예제는 `ck_test_…` 키만 허용합니다. `GET /v1/health` 응답에 `sandbox_v1`이 있는지 확인한 후에만 키를 전송합니다.

테스트 프로젝트의 키에 `stream` 권한을 부여합니다. 먼저 수신 프로그램을 실행한 다음 계정 화면에서 같은 프로젝트의 결제를 시뮬레이션하세요.

```sh
node guides/realtime-events/main.mjs --sandbox
```

메시지 세 건을 받거나 수신 시작 후 60초가 지나거나 Ctrl+C를 누르면 종료됩니다. 콜백이 `false`를 반환해도 종료됩니다. 코드는 읽기를 취소하고 스트림 잠금을 해제합니다. 집계가 0이면 세션 중에 조건에 맞는 완전한 레코드를 받지 못한 것입니다.

**테스트 주소로 실제 자금을 보내지 마세요. Sandbox 알림도 실제 수신자에게 전달될 수 있습니다.**

## 제한 사항과 문제 해결

JSON이나 UTF-8 형식이 잘못되었거나 메시지가 예제의 제한인 65,536자를 넘으면 읽기를 중단합니다. 스트림 끝의 미완성 레코드는 버립니다. HTTP `403`이 발생하면 권한을 확인하세요. 자동 재연결은 없으며 `retry: 5000`은 5초 대기를 권장합니다. `Last-Event-ID`를 통한 재전송은 지원하지 않습니다. 연결이 끊기면 `listEvents`로 조회 가능한 기록을 가져와 `event_id` 기준으로 중복을 제거하세요. 주문을 처리하기 전에 인보이스 상태를 별도로 확인하세요.

[인증](../../docs/ko/authentication.md) · [Sandbox](../../docs/ko/sandbox.md) · [오류 및 재시도](../../docs/ko/errors.md)

[Cryptanio Wiki · 트랜잭션 확인이 의미하는 것](https://cryptanio.com/ko/wiki/transaction-hwagin/)
