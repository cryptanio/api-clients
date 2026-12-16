# 연동 가이드

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[홈](../README.ko.md) · [빠른 시작](../docs/ko/quick-start.md) · [예제](../examples/README.ko.md) · [Sandbox](../docs/ko/sandbox.md)

각 가이드의 로컬 데모부터 시작하세요. 저장소 루트에서 명령을 실행하세요. Node.js 24 LTS에서는 추가 패키지가 필요 없습니다. 데모는 로컬 데이터를 사용하며 API 키 없이 실행됩니다.

| 가이드 | 필요한 도구 |
| --- | --- |
| [Python과 Flask로 ETH 결제 받기](python-crypto-payments/README.ko.md) | Python 3.10+ · Flask 3.1.3 |
| [PHP로 이더리움 네트워크에서 USDT 결제 받기](php-usdt-payments/README.ko.md) | PHP 8.1+ · cURL · Python 3.10+ |
| [Telegram 봇으로 청구서 결제 테스트하기](telegram-payment-bot/README.ko.md) | Node.js 24 |
| [서명된 웹훅으로 주문을 한 번만 결제 처리하기](webhook-order-confirmation/README.ko.md) | Node.js 24 · SQLite |
| [한 프로젝트에서 여러 지갑 주소 모니터링하기](wallet-monitoring/README.ko.md) | Node.js 18+ |
| [장바구니에서 USDT 청구서 만들기](shopping-cart/README.ko.md) | Node.js 24 |
| [Cryptanio Pay로 후원 페이지 만들기](crypto-donations/README.ko.md) | Node.js 24 |
| [청구서 결제 후 30일 이용 권한 부여하기](subscription-access/README.ko.md) | Node.js 24 · SQLite |
| [결제 이벤트를 실시간으로 표시하기](realtime-events/README.ko.md) | Node.js 18+ |
| [인보이스 만료 전후 결제 테스트하기](sandbox-payments/README.ko.md) | Node.js 18+ |

## 예제 10개와 테스트 실행하기

Bash · Python 3.10+ · PHP 8.1+ · cURL · Node.js 24 LTS · [GitHub Actions](../.github/workflows/check.yml)

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 tests/docs.py
bash tests/guides.sh
```

**인증 정보는 서버에만 보관하세요. 테스트 주소로 자금을 보내지 마세요. Sandbox 알림이 실제 수신자에게 전달될 수 있습니다.**
