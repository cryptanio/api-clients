# 从购物车到 USDT 账单

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[全部指南](../README.zh-CN.md) · [shop.mjs](shop.mjs) · [shop.test.mjs](shop.test.mjs) · [Node.js SDK](../../clients/node/README.zh-CN.md) · [Sandbox](../../docs/zh-CN/sandbox.md)

顾客购买两张单价 12.95 USDT 的海报和一张 2.05 USDT 的明信片。服务器只读取商品编号和数量，拒绝重复的商品行，按自有目录中的价格以 0.01 USDT 为单位计算总额。

## 在本地运行

请在仓库根目录运行命令。Node.js 24 LTS 无需额外安装依赖。演示使用本地数据，无需 API 密钥。

```sh
node guides/shopping-cart/shop.mjs
node --test guides/shopping-cart/shop.test.mjs
```

两行的订单总额都是 `27.95`。向顾客展示 `toSend`，本例为 `27.950001`。Cryptanio 可能微调应付金额以区分账单。请将 `asked` 与订单价格对比，并将 `paid` 与 `amount_raw` 对比。只有第二行允许发货。演示不会发货。

## 试用 Sandbox

保存购物车快照及唯一的 `CRYPTANIO_IDEMPOTENCY_KEY`，用 16 至 80 个英文字母、数字、下划线或连字符组成。设置 `CRYPTANIO_PROJECT_ID` 和 `CRYPTANIO_API_KEY`，使用可创建和读取 `invoices` 的 `ck_test_` 密钥。在测试项目中启用以太坊上的 USDT。

```sh
node guides/shopping-cart/shop.mjs --sandbox
```

命令会创建测试账单并读取最新状态。在控制台模拟付款。超时后用相同密钥重试原订单。保存账单 ID 用于后续查询。购物车内容改变时请创建新订单并更换密钥。数据不符或出现 `needs_decision` 时暂停自动发货。

**密钥只应保存在服务器上。切勿向测试地址转账。Sandbox 通知可能会发送给真实收件人。**

[Cryptanio Wiki · 如何在自己的网站接受加密货币付款](https://cryptanio.com/zh/wiki/wangzhan-jiamihuobi-shoukuan/)
