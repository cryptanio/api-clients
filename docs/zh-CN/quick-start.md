# 快速入门

[English](../quick-start.md) · **简体中文** · [Español](../es/quick-start.md) · [Português](../pt/quick-start.md) · [Deutsch](../de/quick-start.md) · [Français](../fr/quick-start.md) · [Русский](../ru/quick-start.md) · [한국어](../ko/quick-start.md) · [日本語](../ja/quick-start.md)

[首页](../../README.zh-CN.md) · [API 参考](api.md) · [示例](../../examples/README.zh-CN.md)

无需密钥即可调用 `GET /v1/health`。它只读取当前 API 状态和可用功能，不会创建数据。

任选一条命令。首次构建可能会下载依赖项。响应中的版本和功能列表可能发生变化。

## 在仓库根目录运行

| 客户端 | macOS / Linux |
| --- | --- |
| [Python](../../clients/python/README.zh-CN.md) | `python3 clients/python/health.py` |
| [Node.js](../../clients/node/README.zh-CN.md) | `node clients/node/health.mjs` |
| [TypeScript](../../clients/typescript/README.zh-CN.md) | `node clients/typescript/health.mts` |
| [PHP](../../clients/php/README.zh-CN.md) | `php clients/php/health.php` |
| [Go](../../clients/go/README.zh-CN.md) | `(cd clients/go && go run ./cmd/health)` |
| [Rust](../../clients/rust/README.zh-CN.md) | `cargo run --locked --manifest-path clients/rust/Cargo.toml --example health` |
| [Java](../../clients/java/README.zh-CN.md) | `(cd clients/java && sh build.sh && java -cp build:build/gson.jar Health)` |
| [C#](../../clients/csharp/README.zh-CN.md) | `dotnet run --project clients/csharp/Health.csproj` |
| [Bash](../../clients/bash/README.zh-CN.md) | `bash clients/bash/cryptanio.sh getHealth` |

## 预期响应

```json
{
  "status": "ok",
  "version": "1.1.3 27",
  "capabilities": [
    "sandbox_v1"
  ]
}
```

## 开始使用

API 供服务器使用。在 Account 中配置 Live 服务和地址池，或选择 Sandbox 进行集成测试。

- 请验证账户。使用 Live 时，在 [My services](https://account.cryptanio.com/finance/services) 中启用所需服务；Sandbox 测试不需要付费服务。
- 创建仅具备最低所需权限的 [API 密钥](https://account.cryptanio.com/api-keys)，并保存在服务器上。
- 选择任务：[监控地址](https://cryptanio.com/zh/docs.html#quickstart)、[创建账单](https://cryptanio.com/zh/docs.html#invoices)或[接收事件](https://cryptanio.com/zh/docs.html#webhooks)。

示例使用 API 密钥选择的模式。Live 写入可能消耗服务配额。示例不会内嵌密钥，而是从环境变量读取。

[从 Sandbox 开始，无需发送加密货币](https://cryptanio.com/zh/docs.html#sandbox)

[身份验证](authentication.md) · [Sandbox](sandbox.md) · [错误与安全重试](errors.md) · [网络与限制](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
