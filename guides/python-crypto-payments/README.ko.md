# Python과 Flask로 ETH 결제 받기

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[실습 가이드](../README.ko.md) · [API 참조](../../docs/ko/api.md) · [인증](../../docs/ko/authentication.md) · [Sandbox](../../docs/ko/sandbox.md) · [오류 처리](../../docs/ko/errors.md)

`0.01 ETH`짜리 워크숍 참가권 결제 페이지를 만듭니다. Flask에서 인보이스를 만들고 서버에 ID를 저장한 뒤, 입금 내역과 주문을 대조합니다. 지갑 없이도 전체 과정을 시험할 수 있습니다.

[app.py](app.py) · [checkout.html](templates/checkout.html) · [requirements.txt](requirements.txt) · [Python SDK](../../clients/python/README.ko.md) · [로컬 테스트](test_app.py)

## 키 없이 결제 흐름 확인하기

Python 3.10 이상이 필요합니다. 저장소 루트에서 POSIX 호환 셸로 다음 명령을 실행하세요. 처음 설치할 때 Flask 3.1.3과 의존 패키지를 내려받습니다. 테스트와 데모에는 키나 외부 API 연결이 필요하지 않습니다.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 guides/python-crypto-payments/test_app.py
CRYPTANIO_MODE=demo python3 guides/python-crypto-payments/app.py
```

`http://127.0.0.1:5051/`을 엽니다. **Create test invoice**를 누르면 상태가 `pending`으로 바뀝니다. **Simulate payment**를 누르고 **Check status**를 눌러도 `paid` 상태가 유지됩니다. 로컬에서 실행하는 시뮬레이션이므로 실제 송금이나 상품 배송은 일어나지 않습니다.

## 서버에서 인보이스를 확인하는 방법

폼은 작업 이름과 위조 요청 방지 토큰을 보냅니다. 가격, 자산, 네트워크는 Flask에서 정합니다. 서버 프로세스는 주문 한 건을 메모리에 저장하며 모든 탭과 브라우저가 이 주문을 공유합니다. 로컬 데모를 처음부터 다시 실행하려면 서버를 재시작하세요.

Sandbox에서는 키를 사용하기 전에 `GET /v1/health` 응답에 `sandbox_v1`이 있는지 확인합니다. SDK는 `POST /v1/invoices`로 인보이스를 생성합니다. **Check status**를 누르면 저장된 ID로 `GET /v1/invoices/{id}`를 호출합니다. 브라우저에서는 금액을 바꾸거나 주문을 결제 완료 상태로 변경할 수 없습니다.

`wei()`는 ETH 금액 문자열의 소수 부분을 18자리까지 0으로 채워 wei 단위의 정수로 변환합니다. `verify()`는 `asked`를 주문 가격과, `amount_raw`를 인보이스 금액과 대조합니다. 새로 확인할 때도 인보이스 금액은 생성 시 지정된 금액과 일치해야 합니다.

서버는 인보이스 ID, 프로젝트, 주문 번호, 네트워크, 자산과 `sandbox: true` 표시를 확인합니다. 상태가 `paid`여도 최소 단위로 표시된 실제 입금액 `paid`가 `amount_raw`와 일치할 때만 결제 완료로 판단합니다. 부분 결제, 기한이 지난 결제, 초과 결제는 별도로 확인하세요. 인보이스 금액이 주문 가격보다 적거나 결제에 `needs_decision` 표시가 있으면 확인에 실패합니다.

## Sandbox 연결하기

`Ctrl+C`로 데모를 중지하세요. Sandbox에서 ETH 결제를 위한 이더리움 테스트 주소가 있는 결제 프로젝트를 선택합니다. 다음 환경 변수는 서버에서만 설정하세요. 소스 코드, URL, 셸 기록에 인증 정보를 남기지 마세요.

- `CRYPTANIO_API_KEY` — 해당 프로젝트의 인보이스를 조회하고 생성할 권한이 있는 `ck_test_…` 키입니다. Live 키는 거부됩니다.
- `CRYPTANIO_PROJECT_ID` — Sandbox 프로젝트 ID를 문자열로 지정합니다.
- `CRYPTANIO_IDEMPOTENCY_KEY` — 주문마다 고유한 작업 키입니다. 영문자, 숫자, 하이픈, 밑줄을 사용해 16자에서 80자 사이로 만드세요. 첫 시도 전에 요청과 함께 저장하고 새 주문에는 다른 키를 사용하세요.

Sandbox 모드를 명시적으로 활성화하고 서버를 다시 시작합니다.

```sh
CRYPTANIO_MODE=sandbox python3 guides/python-crypto-payments/app.py
```

**Create test invoice**를 누르세요. Sandbox 계정에서 ID로 인보이스를 찾고 인보이스 금액 전액이 입금된 것으로 결제 확정을 시뮬레이션합니다. 페이지로 돌아가 **Check status**를 누릅니다. 앱은 송금할 주소를 표시하지 않습니다. **실제로 송금하지 마세요.** Sandbox에 설정된 수신처에는 실제 알림이 전송될 수 있습니다.

## 문제 해결

폼을 제출했을 때 `403` 또는 `409`가 반환되면 페이지를 새로고침하세요. `502` 또는 `unverified`가 표시되면 계정에서 프로젝트, 권한, 테스트 주소, 인보이스를 확인합니다. 생성 응답을 받지 못했다면 원래 작업 키로 같은 요청을 다시 보내세요. 시간 초과만으로 처리 결과를 알 수는 없습니다.

이 개발 서버는 로컬에서 주문 한 건을 처리하는 데만 사용하세요. 실제 상점에서는 사용자 인증, 주문의 영구 저장, 중복 배송을 방지할 원자적 트랜잭션이 필요합니다. Sandbox 결과로 실제 입금을 증명할 수 없습니다.

[Cryptanio Wiki · 인보이스란 무엇인가](https://cryptanio.com/ko/wiki/invoice-ran/)
