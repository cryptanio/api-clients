# 기여 방법

[English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh-CN.md) · [Español](CONTRIBUTING.es.md) · [Português](CONTRIBUTING.pt.md) · [Deutsch](CONTRIBUTING.de.md) · [Français](CONTRIBUTING.fr.md) · [Русский](CONTRIBUTING.ru.md) · **한국어** · [日本語](CONTRIBUTING.ja.md)

[홈](README.ko.md) · [빠른 시작](docs/ko/quick-start.md) · [API 레퍼런스](docs/ko/api.md) · [예제](examples/README.ko.md)

공개 메서드를 OpenAPI와 일치시키고 로컬 테스트와 예상 결과를 추가하세요. 9개 언어 문서를 모두 갱신하고 예제에는 가상 데이터만 사용하세요.

보고서, 로그, 스크린샷에서 키, 웹훅 비밀값, 구매자 링크, 계정 및 거래 정보를 제거하세요. 노출된 키는 즉시 폐기하세요.

## 로컬 테스트

테스트에는 로컬 HTTP 서버와 가상 데이터를 사용합니다. Cryptanio 계정이나 API 키는 필요하지 않습니다.

Python 3.10+ · Node.js 24.3+ · TypeScript 5.9 · PHP 8.1+ (cURL) · Go 1.22+ · Rust (Cargo) · JDK 17+ · .NET 10 · Bash 3.2+ · ShellCheck · curl 8.4+ · jq 1.6+

```sh
python3 tests/docs.py
bash tests/run.sh
```

Python + Node.js

```sh
bash tests/run.sh python node
```

OpenAPI 3.1

```sh
python3 -m venv .venv
.venv/bin/pip install openapi-spec-validator==0.9.0
.venv/bin/openapi-spec-validator openapi/openapi.json
```

[보안](SECURITY.ko.md) · [MIT](LICENSE)
