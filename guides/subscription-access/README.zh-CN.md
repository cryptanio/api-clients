# 账单支付后开通 30 天访问权限

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[全部指南](../README.zh-CN.md) · [access.mjs](access.mjs) · [access.test.mjs](access.test.mjs) · [Node.js SDK](../../clients/node/README.zh-CN.md) · [Sandbox](../../docs/zh-CN/sandbox.md)

读者支付 0.01 ETH，获得 30 天的访问权限。应用根据已付款账单计算到期时间，不会自动从钱包扣款。沙盒不支持 Pay 和 Cryptanio 内置订阅。

## 在本地运行

请在仓库根目录运行命令。Node.js 24 LTS 无需额外安装依赖。演示使用本地数据，无需 API 密钥。

```sh
node guides/subscription-access/access.mjs
node --test guides/subscription-access/access.test.mjs
```

首次检查返回 `granted`，重复检查返回 `duplicate`。示例中 1 月 1 日的付款使访问权限有效至 1 月 31 日 12:00 UTC。SQLite 对每张账单只记一次。提前续费会在原到期时间上增加 30 天。如果权限已过期，新周期从本次付款时间开始。

## 试用 Sandbox

在沙盒中创建一张以太坊网络上的 0.01 ETH 账单，为本周期指定唯一的 `reference`，然后模拟一笔已确认的付款。根据已保存的订单设置 `CRYPTANIO_PROJECT_ID`、`CRYPTANIO_INVOICE_ID` 和 `CRYPTANIO_REFERENCE`。在 `CRYPTANIO_API_KEY` 中填写具有 `invoices` 读取权限的 `ck_test_` 密钥。

```sh
node guides/subscription-access/access.mjs --sandbox
```

命令会查询两次账单。账单状态必须为 `paid`，无需人工决定，且实收金额 `paid` 必须与 `amount_raw` 完全一致。`hold` 表示未延长访问权限。出错时请检查订单、金额和服务器的 UTC 时间。演示在内存中记账。实际应用应使用持久化数据库，并在服务器上将订单绑定到账号。

**密钥只应保存在服务器上。切勿向测试地址转账。Sandbox 通知可能会发送给真实收件人。**

[Cryptanio Wiki · 如何接受加密货币订阅付款](https://cryptanio.com/zh/wiki/crypto-subscription-payments/)
