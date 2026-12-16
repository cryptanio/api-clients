<img src="assets/mark.svg" width="64" alt="">

# Cryptanio API 客户端

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

**将服务器接入 [Cryptanio](https://cryptanio.com/zh/)，即可收取加密货币、开具账单并监控钱包地址。** 九个客户端均支持公开 REST API v1 的全部 17 项操作，包括接收事件流和在沙盒中模拟付款。

[快速入门](docs/zh-CN/quick-start.md) · [API 参考](docs/zh-CN/api.md) · [OpenAPI](openapi/openapi.json) · [示例](examples/README.zh-CN.md) · [集成指南](guides/README.zh-CN.md) · [在线文档](https://cryptanio.com/zh/docs.html)

## 无需密钥，发送首个请求

在仓库根目录下使用 Python 3.10 或更高版本运行以下命令。无需安装额外的软件包。

```sh
python3 clients/python/health.py
```

客户端调用 `GET /v1/health`，以 JSON 格式输出服务状态。模拟付款前，请确认 `capabilities` 中包含 `sandbox_v1`。

## 选择客户端

每种语言的指南都介绍了如何配置客户端并执行相同的服务状态检查。

| 客户端 | 环境要求 |
| --- | --- |
| [Python](clients/python/README.zh-CN.md) | Python 3.10+ |
| [Node.js](clients/node/README.zh-CN.md) | Node.js 18+ |
| [TypeScript](clients/typescript/README.zh-CN.md) | Node.js 24.3+ |
| [PHP](clients/php/README.zh-CN.md) | PHP 8.1+, cURL |
| [Go](clients/go/README.zh-CN.md) | Go 1.22+ |
| [Rust](clients/rust/README.zh-CN.md) | Rust 2021, Cargo, reqwest 0.12, serde_json 1 |
| [Java](clients/java/README.zh-CN.md) | JDK 17+, Gson |
| [C#](clients/csharp/README.zh-CN.md) | .NET 10 |
| [Bash](clients/bash/README.zh-CN.md) | Bash 3.2+, curl 8.4+, jq 1.6+ |

## 集成指南

每篇指南都提供无需密钥即可运行的示例和可在本地重复执行的测试。

- [使用 Python 和 Flask 接受 ETH 付款](guides/python-crypto-payments/README.zh-CN.md)
- [用 Telegram 机器人测试账单支付](guides/telegram-payment-bot/README.zh-CN.md)
- [通过签名 Webhook 确保同一订单只入账一次](guides/webhook-order-confirmation/README.zh-CN.md)

**[查看全部 10 篇指南](guides/README.zh-CN.md)**

## 测试付款

1. 创建具备所需权限的[测试密钥](docs/zh-CN/authentication.md)，并将其保存在服务器上。Live 和 Sandbox 共用地址 `https://api.cryptanio.com/v1`。使用 `ck_test_…` 密钥进入沙盒环境，使用 `ck_live_…` 密钥进入正式环境。
2. 在[沙盒](docs/zh-CN/sandbox.md)中创建指定支付方式的账单。调用 `POST /v1/simulate` 模拟付款，然后检查账单状态。**切勿向测试地址转账。**
3. 测试 [Webhook 投递](docs/zh-CN/webhooks.md)。使用原始请求体验证签名，每个 `event_id` 只处理一次。

## 正式收款前的注意事项

- **避免重复创建账单。** 发送请求前，保存请求体和 `Idempotency-Key`。如果请求超时，请使用相同的请求体和密钥重试。
- **完整保留付款信息。** 金额须保留为字符串。如果 API 返回 `payment_route`，请原样显示付款所需的标签、备忘录、留言或参考编号。
- **在服务器端确认付款。** 发货前务必检查账单状态。买家即使没有付款，也可以从支付页面返回。

## 集成资源

[错误与重试](docs/zh-CN/errors.md) · [使用限制](docs/zh-CN/limits.md) · [常见问题](docs/zh-CN/faq.md) · [AI 集成指南](ai/integration.zh-CN.md) · [MCP](https://cryptanio.com/zh/mcp/)

[参与贡献和测试](CONTRIBUTING.zh-CN.md) · [安全](SECURITY.zh-CN.md) · [更新日志](CHANGELOG.zh-CN.md) · [技术支持](https://cryptanio.com/zh/contact/)

© 2026 Cryptanio。客户端代码、示例和文档采用 [MIT 许可证](LICENSE)。使用 Cryptanio 服务须遵守[服务条款](https://cryptanio.com/zh/terms/)。
