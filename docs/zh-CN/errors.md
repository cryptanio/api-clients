# 错误与安全重试

[English](../errors.md) · **简体中文** · [Español](../es/errors.md) · [Português](../pt/errors.md) · [Deutsch](../de/errors.md) · [Français](../fr/errors.md) · [Русский](../ru/errors.md) · [한국어](../ko/errors.md) · [日本語](../ja/errors.md)

[首页](../../README.zh-CN.md) · [快速入门](quick-start.md) · [API 参考](api.md) · [示例](../../examples/README.zh-CN.md)

```json
{"error":{"code":"forbidden","message":"this API key is read-only"}}
```

业务逻辑使用 HTTP 状态和 error.code，诊断使用 message。成功列表包含 data；单个对象直接返回。Health 使用自身的 status/version 结构，在 503 时也如此。不要依赖 message 的确切措辞。

| HTTP | 操作 |
| --- | --- |
| 400 | 修正 JSON、格式和参数；不要原样重试。 |
| 401 | 检查密钥、到期、一时停用和撤销状态。 |
| 403 | 检查权限范围、读写模式、项目、服务、IP 和账户验证。 |
| 404 | 检查 ID、密钥模式和访问权限；限制可能使资源不可见。 |
| 402 | Monitoring 监控数量限制；请检查套餐。 |
| 409 | 冲突、服务未启用、地址池已占用或达到限制；请检查错误代码。 |
| 429 | 遵守 Retry-After；降低账户所有请求的合计速率 |
| 500 / 503 | 使用有界退避重试；创建账单只能使用原始 Idempotency-Key |

创建账单或模拟付款时，使用相同的请求体和 `Idempotency-Key` 重试。对于其他写入操作，请先检查当前状态。

[网络与限制](limits.md)
