# Cryptanio · TypeScript

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[首页](../../README.zh-CN.md) · [快速入门](../../docs/zh-CN/quick-start.md) · [API 参考](../../docs/zh-CN/api.md) · [示例](../../examples/README.zh-CN.md)

**环境要求**  Node.js 24.3+ · TypeScript 5.9+ (`tsc`) · `@types/node`

## 快速入门

无需密钥即可调用 `GET /v1/health`。它只读取当前 API 状态和可用功能，不会创建数据。

## 在仓库根目录运行

```sh
node clients/typescript/health.mts
```

[health.mts](health.mts)

## 添加到应用程序

将 TypeScript 模块和声明文件放在同一目录，保留同级 Node.js 目录以便共享运行时代码。

[`cryptanio.mjs`](cryptanio.mjs) · [`cryptanio.d.mts`](cryptanio.d.mts) · [`../node/cryptanio.mjs`](../node/cryptanio.mjs)

## 读取最近的事件

在服务器上设置 `CRYPTANIO_API_KEY` 和 `CRYPTANIO_PROJECT_ID`。密钥需有该项目的 `events` 读取权限。此示例最多请求 25 个事件。

```ts
import { Cryptanio, type EventList } from './cryptanio.mjs';

const key = process.env.CRYPTANIO_API_KEY;
const project = process.env.CRYPTANIO_PROJECT_ID;
if (!key || !project) throw new Error('Set the API key and project ID');
const api = new Cryptanio(key);
const page: EventList = await api.listEvents({ project, limit: 25 });
```

[身份验证](../../docs/zh-CN/authentication.md) · [Sandbox](../../docs/zh-CN/sandbox.md) · [错误与安全重试](../../docs/zh-CN/errors.md) · [网络与限制](../../docs/zh-CN/limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)

## API 参考 · v1

| TypeScript | HTTP |
| --- | --- |
| `createWatch` | [POST /v1/watches](https://cryptanio.com/zh/docs/reference/create-watch/) |
| `listWatches` | [GET /v1/watches](https://cryptanio.com/zh/docs/reference/list-watches/) |
| `getWatch` | [GET /v1/watches/{id}](https://cryptanio.com/zh/docs/reference/get-watch/) |
| `deleteWatch` | [DELETE /v1/watches/{id}](https://cryptanio.com/zh/docs/reference/delete-watch/) |
| `listEvents` | [GET /v1/events](https://cryptanio.com/zh/docs/reference/list-events/) |
| `listPayments` | [GET /v1/payments](https://cryptanio.com/zh/docs/reference/list-payments/) |
| `createInvoice` | [POST /v1/invoices](https://cryptanio.com/zh/docs/reference/create-invoice/) |
| `listInvoices` | [GET /v1/invoices](https://cryptanio.com/zh/docs/reference/list-invoices/) |
| `getInvoice` | [GET /v1/invoices/{id}](https://cryptanio.com/zh/docs/reference/get-invoice/) |
| `cancelInvoice` | [POST /v1/invoices/{id}/cancel](https://cryptanio.com/zh/docs/reference/cancel-invoice/) |
| `createEndpoint` | [POST /v1/endpoints](https://cryptanio.com/zh/docs/reference/create-endpoint/) |
| `listEndpoints` | [GET /v1/endpoints](https://cryptanio.com/zh/docs/reference/list-endpoints/) |
| `deleteEndpoint` | [DELETE /v1/endpoints/{id}](https://cryptanio.com/zh/docs/reference/delete-endpoint/) |
| `streamEvents` | [GET /v1/stream](https://cryptanio.com/zh/docs/reference/stream-events/) |
| `getHealth` | [GET /v1/health](https://cryptanio.com/zh/docs/reference/get-health/) |
| `listChains` | [GET /v1/chains](https://cryptanio.com/zh/docs/reference/list-chains/) |
| `simulate` | [POST /v1/simulate](https://cryptanio.com/zh/docs/reference/simulate/) |

## 本地测试

测试使用本地 HTTP 服务器和模拟数据，无需 Cryptanio 账号或 API 密钥。

```sh
bash tests/run.sh typescript
```

[参与贡献](../../CONTRIBUTING.zh-CN.md)
