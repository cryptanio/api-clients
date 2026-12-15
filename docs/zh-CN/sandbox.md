# Sandbox · v1

[English](../sandbox.md) · **简体中文** · [Español](../es/sandbox.md) · [Português](../pt/sandbox.md) · [Deutsch](../de/sandbox.md) · [Français](../fr/sandbox.md) · [Русский](../ru/sandbox.md) · [한국어](../ko/sandbox.md) · [日本語](../ja/sandbox.md)

[首页](../../README.zh-CN.md) · [快速入门](quick-start.md) · [API 参考](api.md) · [示例](../../examples/README.zh-CN.md)

Live 与 Sandbox 使用相同 API 基础地址和 v1 合同。测试密钥选择隔离的测试数据。响应头 X-Cryptanio-Mode 显示模式。请先检查 health.capabilities 中的 sandbox_v1；文档版本不代表已部署。

Sandbox 可用于测试地址、账单、事件、投递、通知和 API 密钥，无需付费服务或转移加密货币。此版本不包含 Pay 和订阅。

- 打开 [Account 中的 Sandbox](https://account.cryptanio.com/payments?environment=sandbox) 并选择项目。在服务工作区中，项目栏右侧的按钮显示当前模式。打开按钮可选择 Live 或 Sandbox。窄屏上项目和控件仍保持一行；可横向滚动项目或打开项目列表。
- 在“地址”中添加测试地址。在“账单”中指定网络和金额，创建测试账单。
- 模拟支付前，请打开“通知”，添加独立的 Webhook，或明确启用电子邮件或 Telegram。不会继承 Live 接收者。测试消息会发送到您选择的真实接收地址。
- 选择地址或账单旁的“模拟支付”。保持同一对话框打开，先应用“支付待处理”，再应用“确认支付”，以继续同一笔交易。若需单独追加转账，请选择“新支付”。然后检查“事件”和“投递”。

每天 200 张账单是创建配额，不是并发限制。同一地址上请求相同金额时，最多可有 20 张未结账单。返回金额可能按最小单位调整，请使用响应中的精确金额。关闭账单会释放名额，其他测试地址使用独立的池。

POST /v1/simulate 需要具有写权限的测试密钥、simulation 权限及 Idempotency-Key。必须且只能提供 invoice_id 或 watch_id。新支付省略 transaction_id，并保存返回的 ID，用于确认或回滚同一笔交易。重试保留相同操作密钥和请求体；下一次状态变更使用新操作密钥。

## 示例

使用有账单访问权限和模拟权限的测试密钥。请选择项目中已配置测试地址的网络。示例使用原生资产。测试通知可能会发送到沙盒内配置的真实收件方。

[示例](../../examples/README.zh-CN.md)

使用 amount_raw 测试少付、追加付款或多付。单笔测试交易的金额和资产保持不变。expire 和 late 仅影响所选账单。过期不创建事件或 Webhook；逾期支付遵循正常接收规则，因此应检查 invoice_status。

Webhook 使用 HTTPS 和正常签名格式，并使用独立的 Sandbox 密钥。接收者须明确配置，不会继承 Live。测试邮件与 Telegram 默认关闭。历史及重新发送保留在 Sandbox 内。重新发送 Webhook 不会创建另一笔支付。

Sandbox 不消耗 Live 余额或配额，也不请求区块链或汇率数据。账户限额：每秒 2 个请求，突发 4 个，100 个有效地址，每个 UTC 日 200 张账单和 500 个事件，每个 UTC 日 200 次实际发送尝试。每次发送最多尝试 3 次，在 1 小时后或下一个 UTC 午夜过期，以较早者为准。

演示地址使用正常地址格式。请勿向其发送真实资金。Sandbox 不提供钱包余额、支付二维码或主网支付链接。

测试账单、事件、发送和场景历史保留 30 天，可能在下一次 Sandbox 操作时清理。有效测试地址将保留到您主动删除为止。

每个新发送任务从每日200次池中预留全部3次尝试。即使首次成功，每个账户每个UTC日也最多新增66个发送任务。

[身份验证](authentication.md) · [错误与安全重试](errors.md) · [网络与限制](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
