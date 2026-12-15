# 常见问题

[English](../faq.md) · **简体中文** · [Español](../es/faq.md) · [Português](../pt/faq.md) · [Deutsch](../de/faq.md) · [Français](../fr/faq.md) · [Русский](../ru/faq.md) · [한국어](../ko/faq.md) · [日本語](../ja/faq.md)

[首页](../../README.zh-CN.md) · [快速入门](quick-start.md) · [API 参考](api.md) · [示例](../../examples/README.zh-CN.md)

## 没有账号可以试用吗？

服务状态和支持的网络可公开查询。模拟付款需要测试密钥。

## 应发送哪个付款链接？

对于交互式账单，请将创建时返回的 `checkout_url` 原样发送给买家。之后查询到的链接仅供查看。

## 跳转回来就表示付款成功吗？

请通过 API 或已验证的 Webhook 检查账单，核对订单和付款详情后再交付。

## 请求超时后可以重试吗？

创建账单或模拟付款时，使用相同的请求体和 `Idempotency-Key` 重试。对于其他写入操作，请先检查当前状态。

[身份验证](authentication.md) · [Sandbox](sandbox.md) · [错误与安全重试](errors.md) · [网络与限制](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
