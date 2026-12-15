# Webhook 事件

[English](../webhooks.md) · **简体中文** · [Español](../es/webhooks.md) · [Português](../pt/webhooks.md) · [Deutsch](../de/webhooks.md) · [Français](../fr/webhooks.md) · [Русский](../ru/webhooks.md) · [한국어](../ko/webhooks.md) · [日本語](../ja/webhooks.md)

[首页](../../README.zh-CN.md) · [快速入门](quick-start.md) · [API 参考](api.md) · [示例](../../examples/README.zh-CN.md)

## 验证签名

在解析 JSON 前，对原始正文的全部字节验证 HMAC，包括空格和换行。时效检查限制重放，但不能替代持久化的 event_id 去重。示例仅接受 64 字符的十六进制签名，以及与服务器时间相差不超过 300 秒的时间戳。请使用对应 webhook 目标的密钥。

[Node.js](../../examples/webhooks/webhook-node.mjs) · [Go](../../examples/webhooks/webhook-go.go)

投递采用至少一次语义，因此事件可能多次到达。验证签名后，在集成中按 `event_id` 去重。将处理记录和业务变更持久化在同一个数据库事务中。tx_id/address/asset 组合不能替代 event_id，因为它会合并不同状态变化、方向和项目。

从已签名正文读取 `event_type` 和 `event_id`。X-Event-Type/X-Event-Id 请求头不包含在 HMAC 中；若使用它们，请与正文比较。更新付款时，请考虑 project_id、direction 和 payment.revision。不要假设投递有序；安全忽略未知类型，同时保留以供诊断。

| 类别 | 正文 |
| --- | --- |
| payment.pending / confirmed / rolled_back | 转入付款 |
| debit.pending / confirmed / rolled_back | 转出付款 |
| contract.approval / owner_added / owner_removed / threshold_changed / permissions_changed | contract |
| contract.rolled_back | contract |
| asset.unexpected | contract；该资产不会计为已接受的付款 |
| account.notice / account.notification / treasury.alarm / subscription.notice | notice.subject, notice.text |
| webhook.test | 不含付款的控制事件 |

`schema_version: v1` 根据事件类型承载 payment、contract 或 notice；webhook.test 不含这些内容。ID 和金额均为字符串。amount_raw 表示最小单位；amount 为十进制表示。通过 chains 检查网络和资产。完整对象结构见 [OpenAPI](https://cryptanio.com/openapi.json)。

| 请求头 | 含义 |
| --- | --- |
| X-Timestamp | 签名时的 Unix 秒数 |
| X-Signature | hex HMAC-SHA256(timestamp + '.' + raw body) |
| X-Event-Id / X-Event-Type | 与已签名的正文比较。 |
| X-Attempt | 从 1 开始的尝试次数 |

持久接收事件后返回 `2xx`。单次尝试超时为 10 秒。网络失败、408、425、429 和 5xx 最多重试 24 小时，延迟从 2 秒至 15 分钟，并加入随机抖动；遵守 Retry-After。不跟随重定向。其他 3xx/4xx 会结束投递；410 会停用目标及其积压消息。

## Webhook 端点

为指定项目添加端口 443 上的公共 HTTPS URL。不允许 URL 凭据、片段、重定向和非公共目标。每个账户最多 20 个端点。各端点拥有独立秘密值，只在首次创建时返回，请保存在服务器上。

[Sandbox](sandbox.md)
