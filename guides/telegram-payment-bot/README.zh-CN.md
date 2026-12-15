# 用 Telegram 机器人测试账单支付

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[指南目录](../README.zh-CN.md) · [代码](bot.mjs) · [测试](bot.test.mjs) · [身份验证](../../docs/zh-CN/authentication.md) · [Sandbox](../../docs/zh-CN/sandbox.md)

顾客订购了一个马克杯。机器人创建一张 0.01 ETH 的测试账单，模拟转账并查询账单状态。它不会发送钱包地址、收取真实资金或安排发货。在 Telegram 内销售数字商品或服务时，必须使用 [Telegram Stars](https://core.telegram.org/bots/payments-stars)。

## 离线体验对话

在仓库根目录下使用 Node.js 24 运行以下命令。无需安装额外的软件包，也不需要账号或密钥。演示会模拟两个服务的响应。测试还会通过本地 HTTP 服务器验证 Node.js 客户端。

```sh
node guides/telegram-payment-bot/bot.mjs
node --test guides/telegram-payment-bot/bot.test.mjs
```

执行 `/invoice` 后会看到 `pending`，执行 `/simulate` 后会看到 `paid`。整段对话使用虚构数据，不会向 Telegram 发送消息。

## 不连接 Telegram，先在沙盒创建账单

这一步会向 Cryptanio 写入数据。沙盒中配置的接收方可能收到真实通知。在收款项目中添加一个以太坊测试地址，并在服务器上设置以下环境变量。

- `CRYPTANIO_API_KEY` — 具有写入权限以及 `invoices` 和 `simulation` 权限的 `ck_test_…` 密钥。
- `CRYPTANIO_PROJECT_ID` — 项目 ID。
- `CRYPTANIO_ORDER_REF` — 唯一的订单编号，例如 `mug-42`。长度为 1–80 个字符，仅可使用英文字母、数字、下划线和连字符。

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox
```

脚本检查 `sandbox_v1` 是否可用，然后创建账单。如果账单仍在等待付款，脚本会模拟付款确认，再次调用 API 查询最新状态。你可以登录账号查看该账单。新订单应使用新的编号。

## 仅启用一个私聊

运行这条命令会连接 Telegram 并实际发送回复。请使用专门的测试机器人，确保它没有启用 Telegram Webhook，也没有其他程序在读取它的消息。将机器人令牌存入 `TELEGRAM_BOT_TOKEN`，将你本人的数字用户 ID 存入 `TELEGRAM_USER_ID`。不要把令牌或 API 密钥写入聊天记录或日志。

```sh
node guides/telegram-payment-bot/bot.mjs --sandbox --telegram
```

依次发送 `/start`、`/invoice`、`/simulate` 和 `/status`。机器人使用 [getUpdates](https://core.telegram.org/bots/api#getupdates) 接收消息，同时核对发件人和私聊 ID。它会忽略转发的消息、群聊消息以及启动前发送的命令。按 Ctrl+C 停止运行。

## 如果没有收到回复

使用相同的项目、订单编号和授权用户重新启动，发送 `/invoice` 找回原账单。机器人为创建账单和模拟付款分别生成稳定的操作密钥。更换编号可能会创建另一张账单。如果进程退出，请检查权限、请求限制和其他 Telegram 连接。若状态为 `review`，请手动核对账单。本示例只处理一个订单，并拒绝 Live 密钥。

[Cryptanio Wiki · 如何在 Telegram 机器人中接受加密货币付款](https://cryptanio.com/zh/wiki/crypto-payments-telegram-bot/)
