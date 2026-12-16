# 示例

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[首页](../README.zh-CN.md) · [集成指南](../guides/README.zh-CN.md) · [快速入门](../docs/zh-CN/quick-start.md) · [API 参考](../docs/zh-CN/api.md)

## Sandbox · Node.js 18+

使用有账单访问权限和模拟权限的测试密钥。请选择项目中已配置测试地址的网络。示例使用原生资产。测试通知可能会发送到沙盒内配置的真实收件方。

逐步执行。每次写入前保存新的 `CRYPTANIO_IDEMPOTENCY_KEY`。仅在用完全相同的输入重试同一步时复用该值。

[sandbox.mjs](sandbox.mjs) · [身份验证](../docs/zh-CN/authentication.md) · [Sandbox](../docs/zh-CN/sandbox.md)

`CRYPTANIO_API_KEY` (`ck_test_…`) · `CRYPTANIO_PROJECT_ID` · `CRYPTANIO_CHAIN` (`ethereum`) · `CRYPTANIO_AMOUNT` (`0.01`)

| Node.js | 输入 | 结果 |
| --- | --- | --- |
| `node examples/sandbox.mjs create` | `CRYPTANIO_IDEMPOTENCY_KEY` ① | `invoice_id` → `CRYPTANIO_INVOICE_ID` |
| `node examples/sandbox.mjs pending` | `CRYPTANIO_INVOICE_ID` + `CRYPTANIO_IDEMPOTENCY_KEY` ② | `transaction_id` → `CRYPTANIO_TRANSACTION_ID` |
| `node examples/sandbox.mjs confirmed` | `CRYPTANIO_INVOICE_ID` + `CRYPTANIO_TRANSACTION_ID` + `CRYPTANIO_IDEMPOTENCY_KEY` ③ | `invoice_status` |
| `node examples/sandbox.mjs status` | `CRYPTANIO_INVOICE_ID` | `invoice_status` |

## Monitoring 监控

在 Account 中创建已启用 Monitoring 的项目，以及具有 watches 和 events 权限的密钥。按要求完成账户验证。从项目设置复制 ID，只添加您确实希望监控的地址。

[integration.mjs](integration.mjs)

```js
import { Cryptanio } from '../clients/node/cryptanio.mjs';
import { watchAddress } from './integration.mjs';

const api = new Cryptanio(process.env.CRYPTANIO_API_KEY);
const { CRYPTANIO_PROJECT_ID, CRYPTANIO_CHAIN, CRYPTANIO_ADDRESS } = process.env;
if (!CRYPTANIO_PROJECT_ID || !CRYPTANIO_CHAIN || !CRYPTANIO_ADDRESS) throw new Error('Missing input');
const watch = await watchAddress(api, CRYPTANIO_PROJECT_ID, CRYPTANIO_CHAIN, CRYPTANIO_ADDRESS);
```

## Payments 账单 · Live

对于交互式账单，请将创建时返回的 `checkout_url` 原样发送给买家。之后查询到的链接仅供查看。

密钥必须允许 `invoices` 和 Payments；Monitoring 示例密钥可能被限制在其他服务。`Idempotency-Key` 包含 16-80 个 ASCII 字母、数字、`-` 和 `_`。使用同一密钥重复相同的规范化请求，会返回现有账单和 `201`；内容改变时返回 `409 conflict`。操作密钥在整个账户内生效。`reference` 不能替代它。

```js
import { startCheckout, hasPaid } from './integration.mjs';

const { invoiceId, checkoutUrl } = await startCheckout(api, {
  project: order.project, reference: order.reference, usd: '12.50'
}, order.operationKey);
```

请通过 API 或已验证的 Webhook 检查账单，核对订单和付款详情后再交付。

```js
const paid = await hasPaid(api, { project: order.project, invoiceId: order.invoiceId, reference: order.reference });
```

向买方显示返回的网络、资产、地址、`amount`和到期时间。如果存在`payment_route`，还必须传递其`kind`和准确的字符串值`value`：destination_tag、memo、comment或reference是将付款归属到该发票的必需信息。订单的`reference`字段是另一个独立字段。

如果返回了`payment_uri`，请将其原样用于付款二维码。Solana Pay reference不是钱包memo：不要用普通地址替换URI，也不要重新拼接URI。如果钱包无法携带必需的标识，请向付款人提供`checkout_url`或兼容的钱包。

## 验证签名

在解析 JSON 前，对原始正文的全部字节验证 HMAC，包括空格和换行。时效检查限制重放，但不能替代持久化的 event_id 去重。示例仅接受 64 字符的十六进制签名，以及与服务器时间相差不超过 300 秒的时间戳。请使用对应 webhook 目标的密钥。

[Webhook 事件](../docs/zh-CN/webhooks.md) · [Node.js](webhooks/webhook-node.mjs) · [Go](webhooks/webhook-go.go)

## SSE 流

请在服务器上读取事件流，用完后关闭。

[readStream](integration.mjs)

SSE 用于服务端集成和实时展示；它不保证投递，也不会重放遗漏事件。请使用带 Bearer 请求头的服务端 HTTP 客户端。标准浏览器 EventSource 无法发送此请求头；不要把 API 密钥放入浏览器代码或查询字符串。

消息使用 event: payment 和自身的 StreamEvent 结构，而非 webhook v1 或 REST Event。注释以冒号开头；心跳约每 20 秒到达。retry: 5000 是重连提示。断开后，请通过 events 获取仍可查询的区块链事件历史。

## 本地测试

测试使用本地 HTTP 服务器和模拟数据，无需 Cryptanio 账号或 API 密钥。

```sh
bash tests/run.sh examples
```

## HTTP · REST v1

示例使用 API 密钥选择的模式。Live 写入可能消耗服务配额。示例不会内嵌密钥，而是从环境变量读取。

| HTTP | curl | JS | PHP | Go | Rust | Python |
| --- | --- | --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/zh/docs/reference/create-watch/) | [curl](https://cryptanio.com/files/examples/api/create-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-watch.php) | [Go](https://cryptanio.com/files/examples/api/create-watch.go) | [Rust](https://cryptanio.com/files/examples/api/create-watch.rs) | [Python](https://cryptanio.com/files/examples/api/create-watch.py) |
| [GET /v1/watches](https://cryptanio.com/zh/docs/reference/list-watches/) | [curl](https://cryptanio.com/files/examples/api/list-watches.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-watches.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-watches.php) | [Go](https://cryptanio.com/files/examples/api/list-watches.go) | [Rust](https://cryptanio.com/files/examples/api/list-watches.rs) | [Python](https://cryptanio.com/files/examples/api/list-watches.py) |
| [GET /v1/watches/{id}](https://cryptanio.com/zh/docs/reference/get-watch/) | [curl](https://cryptanio.com/files/examples/api/get-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-watch.php) | [Go](https://cryptanio.com/files/examples/api/get-watch.go) | [Rust](https://cryptanio.com/files/examples/api/get-watch.rs) | [Python](https://cryptanio.com/files/examples/api/get-watch.py) |
| [DELETE /v1/watches/{id}](https://cryptanio.com/zh/docs/reference/delete-watch/) | [curl](https://cryptanio.com/files/examples/api/delete-watch.sh) | [Node.js](https://cryptanio.com/files/examples/api/delete-watch.mjs) | [PHP](https://cryptanio.com/files/examples/api/delete-watch.php) | [Go](https://cryptanio.com/files/examples/api/delete-watch.go) | [Rust](https://cryptanio.com/files/examples/api/delete-watch.rs) | [Python](https://cryptanio.com/files/examples/api/delete-watch.py) |
| [GET /v1/events](https://cryptanio.com/zh/docs/reference/list-events/) | [curl](https://cryptanio.com/files/examples/api/list-events.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-events.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-events.php) | [Go](https://cryptanio.com/files/examples/api/list-events.go) | [Rust](https://cryptanio.com/files/examples/api/list-events.rs) | [Python](https://cryptanio.com/files/examples/api/list-events.py) |
| [GET /v1/payments](https://cryptanio.com/zh/docs/reference/list-payments/) | [curl](https://cryptanio.com/files/examples/api/list-payments.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-payments.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-payments.php) | [Go](https://cryptanio.com/files/examples/api/list-payments.go) | [Rust](https://cryptanio.com/files/examples/api/list-payments.rs) | [Python](https://cryptanio.com/files/examples/api/list-payments.py) |
| [POST /v1/invoices](https://cryptanio.com/zh/docs/reference/create-invoice/) | [curl](https://cryptanio.com/files/examples/api/create-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-invoice.php) | [Go](https://cryptanio.com/files/examples/api/create-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/create-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/create-invoice.py) |
| [GET /v1/invoices](https://cryptanio.com/zh/docs/reference/list-invoices/) | [curl](https://cryptanio.com/files/examples/api/list-invoices.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-invoices.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-invoices.php) | [Go](https://cryptanio.com/files/examples/api/list-invoices.go) | [Rust](https://cryptanio.com/files/examples/api/list-invoices.rs) | [Python](https://cryptanio.com/files/examples/api/list-invoices.py) |
| [GET /v1/invoices/{id}](https://cryptanio.com/zh/docs/reference/get-invoice/) | [curl](https://cryptanio.com/files/examples/api/get-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-invoice.php) | [Go](https://cryptanio.com/files/examples/api/get-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/get-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/get-invoice.py) |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/zh/docs/reference/cancel-invoice/) | [curl](https://cryptanio.com/files/examples/api/cancel-invoice.sh) | [Node.js](https://cryptanio.com/files/examples/api/cancel-invoice.mjs) | [PHP](https://cryptanio.com/files/examples/api/cancel-invoice.php) | [Go](https://cryptanio.com/files/examples/api/cancel-invoice.go) | [Rust](https://cryptanio.com/files/examples/api/cancel-invoice.rs) | [Python](https://cryptanio.com/files/examples/api/cancel-invoice.py) |
| [POST /v1/endpoints](https://cryptanio.com/zh/docs/reference/create-endpoint/) | [curl](https://cryptanio.com/files/examples/api/create-endpoint.sh) | [Node.js](https://cryptanio.com/files/examples/api/create-endpoint.mjs) | [PHP](https://cryptanio.com/files/examples/api/create-endpoint.php) | [Go](https://cryptanio.com/files/examples/api/create-endpoint.go) | [Rust](https://cryptanio.com/files/examples/api/create-endpoint.rs) | [Python](https://cryptanio.com/files/examples/api/create-endpoint.py) |
| [GET /v1/endpoints](https://cryptanio.com/zh/docs/reference/list-endpoints/) | [curl](https://cryptanio.com/files/examples/api/list-endpoints.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-endpoints.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-endpoints.php) | [Go](https://cryptanio.com/files/examples/api/list-endpoints.go) | [Rust](https://cryptanio.com/files/examples/api/list-endpoints.rs) | [Python](https://cryptanio.com/files/examples/api/list-endpoints.py) |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/zh/docs/reference/delete-endpoint/) | [curl](https://cryptanio.com/files/examples/api/delete-endpoint.sh) | [Node.js](https://cryptanio.com/files/examples/api/delete-endpoint.mjs) | [PHP](https://cryptanio.com/files/examples/api/delete-endpoint.php) | [Go](https://cryptanio.com/files/examples/api/delete-endpoint.go) | [Rust](https://cryptanio.com/files/examples/api/delete-endpoint.rs) | [Python](https://cryptanio.com/files/examples/api/delete-endpoint.py) |
| [GET /v1/stream](https://cryptanio.com/zh/docs/reference/stream-events/) | [curl](https://cryptanio.com/files/examples/api/stream-events.sh) | [Node.js](https://cryptanio.com/files/examples/api/stream-events.mjs) | [PHP](https://cryptanio.com/files/examples/api/stream-events.php) | [Go](https://cryptanio.com/files/examples/api/stream-events.go) | [Rust](https://cryptanio.com/files/examples/api/stream-events.rs) | [Python](https://cryptanio.com/files/examples/api/stream-events.py) |
| [GET /v1/health](https://cryptanio.com/zh/docs/reference/get-health/) | [curl](https://cryptanio.com/files/examples/api/get-health.sh) | [Node.js](https://cryptanio.com/files/examples/api/get-health.mjs) | [PHP](https://cryptanio.com/files/examples/api/get-health.php) | [Go](https://cryptanio.com/files/examples/api/get-health.go) | [Rust](https://cryptanio.com/files/examples/api/get-health.rs) | [Python](https://cryptanio.com/files/examples/api/get-health.py) |
| [GET /v1/chains](https://cryptanio.com/zh/docs/reference/list-chains/) | [curl](https://cryptanio.com/files/examples/api/list-chains.sh) | [Node.js](https://cryptanio.com/files/examples/api/list-chains.mjs) | [PHP](https://cryptanio.com/files/examples/api/list-chains.php) | [Go](https://cryptanio.com/files/examples/api/list-chains.go) | [Rust](https://cryptanio.com/files/examples/api/list-chains.rs) | [Python](https://cryptanio.com/files/examples/api/list-chains.py) |
| [POST /v1/simulate](https://cryptanio.com/zh/docs/reference/simulate/) | [curl](https://cryptanio.com/files/examples/api/simulate.sh) | [Node.js](https://cryptanio.com/files/examples/api/simulate.mjs) | [PHP](https://cryptanio.com/files/examples/api/simulate.php) | [Go](https://cryptanio.com/files/examples/api/simulate.go) | [Rust](https://cryptanio.com/files/examples/api/simulate.rs) | [Python](https://cryptanio.com/files/examples/api/simulate.py) |
