# AI 助手集成指南

[English](integration.md) · **简体中文** · [Español](integration.es.md) · [Português](integration.pt.md) · [Deutsch](integration.de.md) · [Français](integration.fr.md) · [Русский](integration.ru.md) · [한국어](integration.ko.md) · [日本語](integration.ja.md)

[首页](../README.zh-CN.md) · [快速入门](../docs/zh-CN/quick-start.md) · [API 参考](../docs/zh-CN/api.md) · [示例](../examples/README.zh-CN.md)

将 Cryptanio 集成到服务器应用时，请遵循这些指引。

先执行只读调用。创建或修改资源前需获得明确许可。不要在聊天中索取密钥。

[OpenAPI 3.1](../openapi/openapi.json) · [Docs](https://cryptanio.com/zh/docs.md) · [llms.txt](https://cryptanio.com/docs/llms.txt) · [MCP](https://cryptanio.com/zh/mcp/)

## 身份验证

从服务器发送 `Authorization: Bearer <API_KEY>`。在 [Account → API keys](https://account.cryptanio.com/api-keys) 中创建仅授权所需项目和操作的 Live 或 Sandbox 密钥。集成测试请使用 Sandbox。

Live 与 Sandbox 使用相同 API 基础地址和 v1 合同。测试密钥选择隔离的测试数据。响应头 X-Cryptanio-Mode 显示模式。请先检查 health.capabilities 中的 sandbox_v1；文档版本不代表已部署。

## Payments 账单

创建账单或模拟付款时，使用相同的请求体和 `Idempotency-Key` 重试。对于其他写入操作，请先检查当前状态。

对于交互式账单，请将创建时返回的 `checkout_url` 原样发送给买家。之后查询到的链接仅供查看。

请通过 API 或已验证的 Webhook 检查账单，核对订单和付款详情后再交付。

向买方显示返回的网络、资产、地址、`amount`和到期时间。如果存在`payment_route`，还必须传递其`kind`和准确的字符串值`value`：destination_tag、memo、comment或reference是将付款归属到该发票的必需信息。订单的`reference`字段是另一个独立字段。

## 验证签名

在解析 JSON 前，对原始正文的全部字节验证 HMAC，包括空格和换行。时效检查限制重放，但不能替代持久化的 event_id 去重。示例仅接受 64 字符的十六进制签名，以及与服务器时间相差不超过 300 秒的时间戳。请使用对应 webhook 目标的密钥。

投递采用至少一次语义，因此事件可能多次到达。验证签名后，在集成中按 `event_id` 去重。将处理记录和业务变更持久化在同一个数据库事务中。tx_id/address/asset 组合不能替代 event_id，因为它会合并不同状态变化、方向和项目。

[身份验证](../docs/zh-CN/authentication.md) · [Sandbox](../docs/zh-CN/sandbox.md) · [错误与安全重试](../docs/zh-CN/errors.md) · [网络与限制](../docs/zh-CN/limits.md) · [OpenAPI 3.1](../openapi/openapi.json)
