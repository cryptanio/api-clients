# 在同一项目中监控多个钱包地址

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[全部指南](../README.zh-CN.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API 参考](../../docs/zh-CN/api.md)

为运营面板生成收款动态汇总，查看每个地址最近发生的变化。例如，已确认的付款后来可能被撤销。这个示例不计算钱包余额。

## 在本地运行

请使用 Node.js 18 或更高版本，在仓库根目录依次执行这两条命令。演示和测试都无需安装依赖包、提供 API 密钥或连接网络。

```sh
node guides/wallet-monitoring/main.mjs
node --test guides/wallet-monitoring/main.test.mjs
```

监控项 `102` 有两次变化，最新事件为 `payment.rolled_back`。监控项 `101` 有一次 `payment.pending` 事件。

## 代码如何处理数据

`report` 分别调用一次 `listWatches` 和 `listEvents`，两次都按同一项目和网络筛选。它以字符串形式的 ID 保存当前启用的监控项，再通过 `watch_id` 关联事件。同一笔转账的两次状态变化分别计数，重复出现的 `event_id` 仅计一次。

API 按从新到旧的顺序返回数据，因此每个地址的第一条匹配记录就是 `latest`。示例跳过转出交易和没有入账信息的记录。如果没有匹配事件，地址仍会显示，且 `changes: 0`。

## 在 Sandbox 中运行

请将 `CRYPTANIO_API_KEY` 保存在服务器端。示例仅接受 `ck_test_…` 密钥，且会先调用 `GET /v1/health`，确认返回的功能列表中有 `sandbox_v1` 后才发送密钥。

将监控项目 ID 写入 `CRYPTANIO_PROJECT_ID`，将网络代码（如 `ethereum`）写入 `CRYPTANIO_CHAIN`。授予密钥读取 `watches` 和 `events` 的权限。在控制台添加两个测试地址，并向其中一个地址模拟付款。以下命令只读取数据。

```sh
node guides/wallet-monitoring/main.mjs --sandbox
```

如需通过 API 添加地址，请授予 `watches` 写入权限，设置 `CRYPTANIO_ADDRESS`，然后对每个地址执行一次 `node guides/wallet-monitoring/main.mjs --sandbox add`。保存返回的 `watch_id`。示例监控该网络的原生币。如果请求超时，重试前请先查看控制台中的地址列表。

**切勿向测试地址转账。Sandbox 通知可能会发给真实收件人。**

## 限制与故障排查

汇总最多读取所选项目和网络中的 100 个监控项和最近 50 条事件。如果 `more_watches` 或 `more_events` 为 `true`，请保留原筛选条件，将相应列表的 `next_before` 作为 `before` 请求下一页。如果没有数据，请检查网络和项目。遇到 HTTP `403` 时，请检查两项权限及项目访问范围。

[身份验证](../../docs/zh-CN/authentication.md) · [Sandbox](../../docs/zh-CN/sandbox.md) · [错误与重试](../../docs/zh-CN/errors.md)

[Cryptanio Wiki · 如何在一个地方跟踪多个加密货币钱包](https://cryptanio.com/zh/wiki/monitor-multiple-crypto-wallets/)
