# 빠른 시작

[English](../quick-start.md) · [简体中文](../zh-CN/quick-start.md) · [Español](../es/quick-start.md) · [Português](../pt/quick-start.md) · [Deutsch](../de/quick-start.md) · [Français](../fr/quick-start.md) · [Русский](../ru/quick-start.md) · **한국어** · [日本語](../ja/quick-start.md)

[홈](../../README.ko.md) · [API 레퍼런스](api.md) · [예제](../../examples/README.ko.md)

키 없이 `GET /v1/health`를 호출하세요. 데이터를 생성하지 않고 현재 API 상태와 지원 기능을 확인할 수 있습니다.

명령어 하나를 선택하세요. 처음 빌드할 때 종속 항목을 다운로드할 수 있습니다. 응답의 버전과 기능 목록은 달라질 수 있습니다.

## 저장소 루트에서 실행

| 클라이언트 | macOS / Linux |
| --- | --- |
| [Python](../../clients/python/README.ko.md) | `python3 clients/python/health.py` |
| [Node.js](../../clients/node/README.ko.md) | `node clients/node/health.mjs` |
| [TypeScript](../../clients/typescript/README.ko.md) | `node clients/typescript/health.mts` |
| [PHP](../../clients/php/README.ko.md) | `php clients/php/health.php` |
| [Go](../../clients/go/README.ko.md) | `(cd clients/go && go run ./cmd/health)` |
| [Rust](../../clients/rust/README.ko.md) | `cargo run --locked --manifest-path clients/rust/Cargo.toml --example health` |
| [Java](../../clients/java/README.ko.md) | `(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)` |
| [C#](../../clients/csharp/README.ko.md) | `dotnet run --project clients/csharp/Health.csproj` |
| [Bash](../../clients/bash/README.ko.md) | `bash clients/bash/cryptanio.sh getHealth` |

## 예상 응답

```json
{
  "status": "ok",
  "version": "1.1.3 27",
  "capabilities": [
    "sandbox_v1"
  ]
}
```

## 시작하기

API는 서버용입니다. Account에서 Live 서비스와 주소 풀을 설정하거나 통합 테스트용 Sandbox를 선택하세요.

- 계정을 인증하세요. Live는 [My services](https://account.cryptanio.com/finance/services)에서 필요한 서비스를 활성화해야 하며 Sandbox 테스트에는 유료 서비스가 필요하지 않습니다.
- 최소 권한으로 [API 키](https://account.cryptanio.com/api-keys)를 만들고 서버에 보관하세요.
- 작업을 선택하세요: [주소 모니터링](https://cryptanio.com/ko/docs.html#quickstart), [청구서 생성](https://cryptanio.com/ko/docs.html#invoices) 또는 [이벤트 수신](https://cryptanio.com/ko/docs.html#webhooks).

예제는 API 키로 선택한 모드를 사용합니다. Live 쓰기는 서비스 할당량을 소비할 수 있습니다. 키는 예제에 포함되지 않으며 환경 변수에서 읽습니다.

[암호화폐 전송 없이 Sandbox로 시작하기](https://cryptanio.com/ko/docs.html#sandbox)

[인증](authentication.md) · [Sandbox](sandbox.md) · [오류 및 안전한 재시도](errors.md) · [네트워크 및 한도](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
