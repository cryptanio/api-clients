# 身份验证

[English](../authentication.md) · **简体中文** · [Español](../es/authentication.md) · [Português](../pt/authentication.md) · [Deutsch](../de/authentication.md) · [Français](../fr/authentication.md) · [Русский](../ru/authentication.md) · [한국어](../ko/authentication.md) · [日本語](../ja/authentication.md)

[首页](../../README.zh-CN.md) · [快速入门](quick-start.md) · [API 参考](api.md) · [示例](../../examples/README.zh-CN.md)

从服务器发送 `Authorization: Bearer <API_KEY>`。在 [Account → API keys](https://account.cryptanio.com/api-keys) 中创建仅授权所需项目和操作的 Live 或 Sandbox 密钥。集成测试请使用 Sandbox。

密钥可允许只读访问、指定操作、单个项目或服务，以及指定 IP/CIDR 范围。到期、暂停和撤销也影响访问。轮换密钥时，请创建具有适当限制的替代密钥，切换集成后再撤销旧密钥。切勿将密钥嵌入浏览器代码、移动应用或 URL。

| 权限范围 | 用途 |
| --- | --- |
| `watches` | Monitoring |
| `events` | 事件与付款 |
| `invoices` | Payments 账单 |
| `webhooks` | Webhook 端点 |
| `stream` | SSE |
| `simulation` | 模拟 Sandbox 支付 |

各项限制同时适用，不能相互替代。`401` 表示密钥未被接受；`403` 可能表示权限不足或 IP 不被允许。无权访问的资源可能返回 `404`。参见[错误与重试](https://cryptanio.com/zh/docs.html#errors)。

分享报告、日志或截图前请移除密钥、Webhook 密钥、买家链接、账号及交易数据。立即吊销泄露的密钥。

[安全](../../SECURITY.zh-CN.md)
