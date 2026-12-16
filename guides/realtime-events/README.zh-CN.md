# 实时显示付款事件

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[全部指南](../README.zh-CN.md) · [main.mjs](main.mjs) · [main.test.mjs](main.test.mjs) · [API 参考](../../docs/zh-CN/api.md)

通过服务器发送事件（SSE）将面板的后端连接到 `GET /v1/stream`。示例只输出事件 ID 和类型。不要在浏览器代码或 URL 中放入 Bearer 密钥。

## 在本地运行

请使用 Node.js 18 或更高版本，在仓库根目录依次执行这两条命令。演示和测试都无需安装依赖包、提供 API 密钥或连接网络。

```sh
node guides/realtime-events/main.mjs
node --test guides/realtime-events/main.test.mjs
```

演示先输出事件 `201` 的 `payment.pending`，再输出事件 `202` 的 `payment.confirmed`，最后显示 `{"received":2}`。示例有意将一个 UTF-8 字符拆到两个数据块中。

## 代码如何处理数据

`streamEvents()` 返回字节流。一个数据块可能只含某个字符的一部分，也可能含有多条消息。`consume` 始终使用同一个 `TextDecoder`，识别 LF、CR 和 CRLF 换行符，并用换行符拼接连续的 `data:` 行。只有空行才表示一条记录结束。

解析器跳过心跳注释，读取 `event: payment` 消息中的 JSON。数据格式为 `StreamEvent`，请根据 `event_type` 判断变化类型。消息里可能没有 `payment` 对象。

## 在 Sandbox 中运行

请将 `CRYPTANIO_API_KEY` 保存在服务器端。示例仅接受 `ck_test_…` 密钥，且会先调用 `GET /v1/health`，确认返回的功能列表中有 `sandbox_v1` 后才发送密钥。

授予测试项目的密钥 `stream` 权限。先启动监听程序，再在控制台中为同一项目模拟付款。

```sh
node guides/realtime-events/main.mjs --sandbox
```

收到三条消息、监听满 60 秒或按下 Ctrl+C 时，程序就会停止。回调函数返回 `false` 也可以停止监听。程序会取消读取并释放流锁。计数为零表示会话期间没有收到完整且匹配的记录。

**切勿向测试地址转账。Sandbox 通知可能会发给真实收件人。**

## 限制与故障排查

如果 JSON 或 UTF-8 格式有误，或消息超过示例设定的 65,536 个字符上限，程序会停止读取。流结束时未完成的记录会被丢弃。遇到 HTTP `403` 请检查权限。客户端不会自动重连，`retry: 5000` 建议等待五秒。服务不支持通过 `Last-Event-ID` 重放消息。断线后请用 `listEvents` 查询可用历史记录，并按 `event_id` 去重。发货前请另行核对账单状态。

[身份验证](../../docs/zh-CN/authentication.md) · [Sandbox](../../docs/zh-CN/sandbox.md) · [错误与重试](../../docs/zh-CN/errors.md)

[Cryptanio Wiki · 交易确认意味着什么](https://cryptanio.com/zh/wiki/jiaoyi-queren/)
