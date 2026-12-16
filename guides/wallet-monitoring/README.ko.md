# 한 프로젝트에서 여러 지갑 주소 모니터링하기

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[전체 가이드](../README.ko.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API 참조](../../docs/ko/api.md)

운영 대시보드에서 주소별 최근 입금 내역을 한눈에 확인할 수 있는 요약표를 만듭니다. 이미 확정된 송금이 취소된 경우에도 최신 변경 사항이 표시됩니다. 지갑 잔액은 계산하지 않습니다.

## 로컬 실행

Node.js 18 이상을 사용하세요. 저장소 루트에서 두 명령을 실행합니다. 데모와 테스트에는 별도 패키지나 API 키, 네트워크 연결이 필요하지 않습니다.

```sh
node guides/wallet-monitoring/main.mjs
node --test guides/wallet-monitoring/main.test.mjs
```

모니터링 항목 `102`에는 변경 사항이 두 건 있으며 가장 최근 이벤트는 `payment.rolled_back`입니다. 항목 `101`에는 `payment.pending` 이벤트가 한 건 있습니다.

## 코드 작동 방식

`report`는 같은 프로젝트와 네트워크 필터로 `listWatches`와 `listEvents`를 각각 한 번 호출합니다. 활성 모니터링 항목을 문자열 ID로 저장하고 `watch_id`를 기준으로 이벤트를 연결합니다. 한 송금의 상태가 두 번 바뀌면 두 건으로 집계하되 동일한 `event_id`가 반복되면 한 건만 셉니다.

API는 최신 이벤트부터 반환합니다. 따라서 주소별로 처음 일치한 이벤트가 `latest`에 들어갑니다. 출금이나 입금 정보가 없는 기록은 건너뜁니다. 일치하는 이벤트가 없는 주소도 `changes: 0`으로 표시합니다.

## Sandbox에서 테스트

`CRYPTANIO_API_KEY`는 서버에 보관하세요. 이 예제는 `ck_test_…` 키만 허용합니다. `GET /v1/health` 응답에 `sandbox_v1`이 있는지 확인한 후에만 키를 전송합니다.

`CRYPTANIO_PROJECT_ID`에 모니터링 프로젝트 ID를, `CRYPTANIO_CHAIN`에 `ethereum` 같은 네트워크 코드를 설정하세요. 키에 `watches` 및 `events` 읽기 권한을 부여합니다. 계정에서 테스트 주소 두 개를 추가하고 한 곳으로 결제를 시뮬레이션하세요. 다음 명령은 데이터만 조회합니다.

```sh
node guides/wallet-monitoring/main.mjs --sandbox
```

API로 주소를 추가하려면 `watches` 쓰기 권한을 부여하고 `CRYPTANIO_ADDRESS`를 설정한 뒤 주소마다 `node guides/wallet-monitoring/main.mjs --sandbox add`를 한 번씩 실행하세요. 응답의 `watch_id`를 저장합니다. 예제는 네트워크의 기본 코인을 사용합니다. 시간이 초과되면 계정의 주소 목록을 확인한 뒤 재시도하세요.

**테스트 주소로 실제 자금을 보내지 마세요. Sandbox 알림도 실제 수신자에게 전달될 수 있습니다.**

## 제한 사항과 문제 해결

선택한 프로젝트와 네트워크에서 최대 100개의 모니터링 항목과 최근 이벤트 50개를 조회합니다. `more_watches` 또는 `more_events`가 `true`이면 해당 목록의 `next_before`를 `before`에 넣고 필터는 유지해 다음 페이지를 요청하세요. 결과가 비어 있으면 네트워크와 프로젝트를 확인하세요. HTTP `403`이 발생하면 두 권한과 프로젝트 접근 범위를 확인하세요.

[인증](../../docs/ko/authentication.md) · [Sandbox](../../docs/ko/sandbox.md) · [오류 및 재시도](../../docs/ko/errors.md)

[Cryptanio Wiki · 여러 암호화폐 지갑을 한곳에서 추적하는 방법](https://cryptanio.com/ko/wiki/monitor-multiple-crypto-wallets/)
