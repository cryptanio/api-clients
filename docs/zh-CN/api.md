# API 参考 · v1

[English](../api.md) · **简体中文** · [Español](../es/api.md) · [Português](../pt/api.md) · [Deutsch](../de/api.md) · [Français](../fr/api.md) · [Русский](../ru/api.md) · [한국어](../ko/api.md) · [日本語](../ja/api.md)

[首页](../../README.zh-CN.md) · [快速入门](quick-start.md) · [示例](../../examples/README.zh-CN.md)

[身份验证](authentication.md) · [Sandbox](sandbox.md) · [错误与安全重试](errors.md) · [网络与限制](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

| HTTP | Node.js · TypeScript · PHP · Java · Bash | Python · Rust | Go | C# |
| --- | --- | --- | --- | --- |
| [POST /v1/watches](https://cryptanio.com/zh/docs/reference/create-watch/) | `createWatch` | `create_watch` | `CreateWatch` | `CreateWatchAsync` |
| [GET /v1/watches](https://cryptanio.com/zh/docs/reference/list-watches/) | `listWatches` | `list_watches` | `ListWatches` | `ListWatchesAsync` |
| [GET /v1/watches/{id}](https://cryptanio.com/zh/docs/reference/get-watch/) | `getWatch` | `get_watch` | `GetWatch` | `GetWatchAsync` |
| [DELETE /v1/watches/{id}](https://cryptanio.com/zh/docs/reference/delete-watch/) | `deleteWatch` | `delete_watch` | `DeleteWatch` | `DeleteWatchAsync` |
| [GET /v1/events](https://cryptanio.com/zh/docs/reference/list-events/) | `listEvents` | `list_events` | `ListEvents` | `ListEventsAsync` |
| [GET /v1/payments](https://cryptanio.com/zh/docs/reference/list-payments/) | `listPayments` | `list_payments` | `ListPayments` | `ListPaymentsAsync` |
| [POST /v1/invoices](https://cryptanio.com/zh/docs/reference/create-invoice/) | `createInvoice` | `create_invoice` | `CreateInvoice` | `CreateInvoiceAsync` |
| [GET /v1/invoices](https://cryptanio.com/zh/docs/reference/list-invoices/) | `listInvoices` | `list_invoices` | `ListInvoices` | `ListInvoicesAsync` |
| [GET /v1/invoices/{id}](https://cryptanio.com/zh/docs/reference/get-invoice/) | `getInvoice` | `get_invoice` | `GetInvoice` | `GetInvoiceAsync` |
| [POST /v1/invoices/{id}/cancel](https://cryptanio.com/zh/docs/reference/cancel-invoice/) | `cancelInvoice` | `cancel_invoice` | `CancelInvoice` | `CancelInvoiceAsync` |
| [POST /v1/endpoints](https://cryptanio.com/zh/docs/reference/create-endpoint/) | `createEndpoint` | `create_endpoint` | `CreateEndpoint` | `CreateEndpointAsync` |
| [GET /v1/endpoints](https://cryptanio.com/zh/docs/reference/list-endpoints/) | `listEndpoints` | `list_endpoints` | `ListEndpoints` | `ListEndpointsAsync` |
| [DELETE /v1/endpoints/{id}](https://cryptanio.com/zh/docs/reference/delete-endpoint/) | `deleteEndpoint` | `delete_endpoint` | `DeleteEndpoint` | `DeleteEndpointAsync` |
| [GET /v1/stream](https://cryptanio.com/zh/docs/reference/stream-events/) | `streamEvents` | `stream_events` | `StreamEvents` | `StreamEventsAsync` |
| [GET /v1/health](https://cryptanio.com/zh/docs/reference/get-health/) | `getHealth` | `get_health` | `GetHealth` | `GetHealthAsync` |
| [GET /v1/chains](https://cryptanio.com/zh/docs/reference/list-chains/) | `listChains` | `list_chains` | `ListChains` | `ListChainsAsync` |
| [POST /v1/simulate](https://cryptanio.com/zh/docs/reference/simulate/) | `simulate` | `simulate` | `Simulate` | `SimulateAsync` |

## Monitoring 监控

监控对象属于一个 Monitoring 项目。同一地址可在多个项目中使用，各自配置独立的方向和资产规则。请在 Account 中连接地址簿列表和 Address Sources；此 REST API 不提供其管理命令。

列表按 ID 降序排列。若存在 `next_before`，请在下一请求中作为 `before` 传入，并保持项目和筛选条件不变。`limit` 默认值为 50，上限为 200。将 ID 保存为字符串。移除监控会使其退出有效列表；此处移除不会从其他项目或地址簿删除该地址。

## 事件与历史

`/v1/events` 返回密钥可访问的跨服务事件；`/v1/payments` 仅限 Payments。可按 project、address、chain、type、watch_id 和 tx_id 筛选。`before` 是 ID 游标，不是日期；没有 from/to 筛选。`next_before` 可获取下一页。

检测到的事件历史最多可查询 30 天。这并不是所有已投递消息的档案：不保证能通过它恢复 notice 和 webhook.test 消息。REST Event 使用独立于 webhook 的结构；v1 内可能新增字段。

## 付款与账单状态

区块链付款状态与订单状态不同。payment.pending 表示确认数不足时检测到付款，payment.confirmed 表示达到网络或项目的确认规则，payment.rolled_back 表示发生回滚。不要根据 pending、转出扣款或模拟事件履行订单。

| Invoice | 含义 |
| --- | --- |
| pending | 等待付款 |
| seen | 已检测到付款，等待确认 |
| partial | 已收到部分款项；依照项目的部分付款政策处理 |
| paid | 付款已接受 |
| underpaid | 少付金额需要作出处理决定 |
| overpaid | 多付金额需要依照适用政策作出处理决定 |
| late | 到期后付款需要作出处理决定 |
| expired | 付款窗口已到期 |
| canceled | 账单已取消；记录仍可读取。 |

underpaid、overpaid 和 late 时存在 `needs_decision`。请在 Account 中处理这些状态。链重组和重新纳入区块可能产生新的状态变化及新的 `payment.revision`；confirmed 并不无条件保证未来不会变化。

## SSE 流

SSE 用于服务端集成和实时展示；它不保证投递，也不会重放遗漏事件。请使用带 Bearer 请求头的服务端 HTTP 客户端。标准浏览器 EventSource 无法发送此请求头；不要把 API 密钥放入浏览器代码或查询字符串。

消息使用 event: payment 和自身的 StreamEvent 结构，而非 webhook v1 或 REST Event。注释以冒号开头；心跳约每 20 秒到达。retry: 5000 是重连提示。断开后，请通过 events 获取仍可查询的区块链事件历史。

[Webhook 事件](webhooks.md)

## API 版本

本参考描述版本 `1.1.3 27` 中的 `v1`；更新于 2026-11-17。使用新能力前，请通过 `GET /v1/health` 检查已部署版本。文档版本不能证明部署已完成。

| 公开 API | 合同 |
| --- | --- |
| `https://api.cryptanio.com` | `/v1` |

稳定集成请使用 `/v1`。无版本路径会选择环境当前的稳定合约；未知 `/vN` 返回 `404`。`X-API-Version` 标识合约；`X-Server-Version` 和 `health.version` 标识产品版本，不代表另一种 API 合约。

[下载 OpenAPI 3.1](https://cryptanio.com/openapi.json)
