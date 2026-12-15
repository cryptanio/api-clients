# 通过签名 Webhook 确保同一订单只入账一次

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[指南目录](../README.zh-CN.md) · [代码](server.mjs) · [测试](server.test.mjs) · [身份验证](../../docs/zh-CN/authentication.md) · [Sandbox](../../docs/zh-CN/sandbox.md) · [Webhook](../../docs/zh-CN/webhooks.md) · [签名验证](../../examples/webhooks/webhook-node.mjs)

网店收到了两次相同的付款通知。服务器验证签名、查询账单的当前状态，最后只在 SQLite 中登记一笔测试入账记录。示例只接受预先配置的一个沙盒订单，不涉及真实资金，也不会触发发货。

## 测试重复请求和被修改的请求

在仓库根目录下使用 Node.js 24 运行以下命令。示例使用内置的 `node:sqlite` 模块，无需额外的软件包或密钥。演示在内存中运行，测试还会在本地端口上验证 HTTP 请求处理流程。

```sh
node guides/webhook-order-confirmation/server.mjs
node --test guides/webhook-order-confirmation/server.test.mjs
```

预期输出依次为 `200 credited`、`200 duplicate`、`401 invalid` 和 `Sandbox credits: 1`。即使只在签名后的请求体中添加一个空格，也会导致验签失败。

## 连接沙盒

1. 在收款项目中创建一张测试账单，并为 `reference` 指定唯一的订单编号。将项目 ID、账单 ID 和订单编号保存在服务器上。切勿从买家浏览器的跳转地址读取这些值。
2. 为该项目单独配置沙盒 Webhook。使用端口 443 上的公共 HTTPS 地址，把 `POST /webhook` 转发到 `127.0.0.1:8787`，保持请求体和签名相关请求头不变。保存注册时显示的签名密钥。
3. 根据服务器保存的订单设置 `CRYPTANIO_PROJECT_ID`、`CRYPTANIO_INVOICE_ID` 和 `CRYPTANIO_ORDER_REF`。每个值限 1–80 个字符，仅可使用英文字母、数字、下划线和连字符。把具有账单读取权限的 `ck_test_…` 密钥存入 `CRYPTANIO_API_KEY`，把 Webhook 签名密钥存入 `CRYPTANIO_WEBHOOK_SECRET`。
4. 在 `CRYPTANIO_ORDER_DB` 中指定专用 SQLite 文件的绝对路径。选择仓库外的私有目录，并确保应用有写入权限。

```sh
node guides/webhook-order-confirmation/server.mjs --sandbox
```

等到出现 `Listening`，再登录账号，为该账单模拟一笔已确认的付款。配置的接收方可能收到真实的测试消息。重新投递同一条通知，检查 `sandbox_credits` 表中是否仍只有一行。重启时继续使用同一个数据库文件。按 Ctrl+C 停止服务。

## 服务器如何判断是否入账

签名覆盖时间戳和请求体的原始字节。允许的时钟偏差为 300 秒，请求体上限为 64 KiB。只有指定项目及账单的入款事件 `payment.confirmed` 才会触发 API 查询。返回的订单编号必须与保存的编号一致。账单必须属于沙盒，状态为 `paid`，且无需人工决定。

服务器在一次插入操作中同时记录事件和入账结果。每个项目内的事件、账单和订单分别受唯一性约束，因此即使两次投递同时到达，也不会重复入账。

## 如何处理响应

- `401` — 检查签名密钥、系统时间和原始请求体。`413` 表示请求体过大。
- `204` — 服务器忽略了与此场景无关的事件。`409` 表示账单信息不匹配。
- `200 review` — 请手动核对账单。`503` 表示 API 或数据库出错，可以重新投递。

本示例只处理付款确认。在启用自动发货之前，请另外实现交易回滚和部分付款的对账流程。

[Cryptanio Wiki · 如何通过 webhook 自动确认订单付款](https://cryptanio.com/zh/wiki/webhook-zidong-queren-dingdan-fukuan/)
