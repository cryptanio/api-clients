# 测试到期前和到期后的付款

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[全部指南](../README.zh-CN.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API 参考](../../docs/zh-CN/api.md)

检查订单系统如何处理按时到账和逾期到账的付款。两个场景各自创建一张固定金额的账单。模拟过程中不会产生区块链交易。

## 在本地运行

请使用 Node.js 18 或更高版本，在仓库根目录依次执行这两条命令。演示和测试都无需安装依赖包、提供 API 密钥或连接网络。

```sh
node guides/sandbox-payments/main.mjs
node --test guides/sandbox-payments/main.test.mjs
```

账单 `301` 从 `seen` 变成 `paid`。账单 `302` 的结果是 `current_status: "late"` 和 `needs_decision: true`。这是演示数据，实际结果取决于项目对逾期付款的处理规则。

## 代码如何处理数据

调用 `createInvoice` 后，代码会检查项目、账单 ID 和 `sandbox` 标记。接着用 `payment.pending` 调用 `simulate`，保存返回的 `transaction_id`。确认付款时把同一个 ID 传给 `payment.confirmed`，否则会新建另一笔付款。

每次写入的 `Idempotency-Key` 都由运行 ID、场景和步骤组成。重试时服务器可能返回已保存的结果，并标记 `replayed: true`。最后单独调用 `getInvoice` 获取当前状态。

## 在 Sandbox 中运行

请将 `CRYPTANIO_API_KEY` 保存在服务器端。示例仅接受 `ck_test_…` 密钥，且会先调用 `GET /v1/health`，确认返回的功能列表中有 `sandbox_v1` 后才发送密钥。

授予密钥写入权限并启用 `invoices` 和 `simulation`。选择一个已有测试地址的收款项目。设置 `CRYPTANIO_PROJECT_ID`、网络代码 `CRYPTANIO_CHAIN`（如 `ethereum`）和 `CRYPTANIO_AMOUNT`。金额用字符串表示，例如 `0.01`，单位是该网络的原生币。

运行前请保存上述参数和唯一的 `CRYPTANIO_RUN_ID`。ID 长度为 16 至 60 个字符，可以使用 ASCII 字母、数字、连字符和下划线。以下命令会创建账单并模拟付款的两个阶段。

```sh
node guides/sandbox-payments/main.mjs --sandbox
```

要测试逾期付款，请保存一个新的运行 ID，再执行 `node guides/sandbox-payments/main.mjs --sandbox late`。程序会另建账单，发送 `action: "late"`，不指定时间或事件类型。查看 `current_status`。如果 `needs_decision` 为 `true`，请在控制台查看账单并进行处理。

**切勿向测试地址转账。Sandbox 通知可能会发给真实收件人。**

## 限制与故障排查

请求超时后，请使用保存的参数和运行 ID 重复同一条命令。更换 ID 可能会创建第二张账单。遇到 HTTP `409` 时，请检查原始参数以及是否有可用地址。遇到 `429` 请按 `Retry-After` 指定的时间等待。此示例不会发货。Sandbox 不支持交互式收银台和订阅。

[身份验证](../../docs/zh-CN/authentication.md) · [Sandbox](../../docs/zh-CN/sandbox.md) · [错误与重试](../../docs/zh-CN/errors.md)

[Cryptanio Wiki · 发送加密货币后，为什么订单仍显示未付款](https://cryptanio.com/zh/wiki/crypto-payment-order-unpaid/)
