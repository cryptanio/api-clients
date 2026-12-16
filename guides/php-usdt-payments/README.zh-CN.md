# 使用 PHP 在以太坊上接受 USDT 付款

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[实战指南](../README.zh-CN.md) · [API 参考](../../docs/zh-CN/api.md) · [身份验证](../../docs/zh-CN/authentication.md) · [Sandbox](../../docs/zh-CN/sandbox.md) · [错误处理](../../docs/zh-CN/errors.md)

为一张售价 `12.50 USDT` 的摄影作品开具账单。这个示例使用以太坊上的 ERC-20 代币，说明账单金额为何可能与订单价格略有差异，以及如何用 PHP 核对两笔金额。

[public/index.php](public/index.php) · [checkout.php](checkout.php) · [PHP SDK](../../clients/php/README.zh-CN.md) · [本地测试](test_checkout.py)

## 无需密钥，在本地体验收款流程

需要 PHP 8.1 或更高版本，且已启用 cURL 和会话功能。测试还会用到 Python 3.10 或更高版本的标准库。在仓库根目录下运行以下命令。`-t` 参数只向浏览器开放 `public` 目录，SDK 和服务器处理代码保存在该目录之外。无需密钥，也不会调用外部 API。

```sh
python3 guides/php-usdt-payments/test_checkout.py
CRYPTANIO_MODE=demo php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

打开 `http://127.0.0.1:8052/`。点击 **Create test invoice**，状态变为 `pending`。依次点击 **Simulate payment** 和 **Check status**，状态仍为 `paid`。模拟操作在本地完成，不会转账或发货。

## 服务器如何核对账单

表单只提交操作名称和防止跨站请求伪造的令牌。PHP 在会话中保存已核验的账单摘要。示例中的 `asked` 为 `12.5`，而 `amount` 为 `12.500001`。相差一个最小单位就可以区分两张账单。清除会话 Cookie 即可重新演示。

在 Sandbox 模式下，服务器会先调用 `GET /v1/health`，确认响应中包含 `sandbox_v1` 后才使用密钥。SDK 通过 `POST /v1/invoices` 创建账单。点击 **Check status** 时，服务器使用已保存的 ID 调用 `GET /v1/invoices/{id}`。浏览器无法修改金额或将订单标记为已付款。

`units()` 将小数部分补齐至 6 位，整个过程无需浮点运算。示例账单的金额为 `12500001` 个最小单位。`verifyInvoice()` 核对 `asked` 与订单价格，并检查 `amount_raw`。刷新时还会将当前金额与原始账单金额比对。其他网络的精度可能不同。

服务器会核对账单 ID、项目、订单编号、网络、资产及 `sandbox: true` 标志。只有 `paid` 字段中的实收金额与 `amount_raw` 按最小单位计算完全相等时，才接受 `paid` 状态。部分付款、逾期付款和超额付款需要单独处理。如果账单金额低于订单价格，或付款带有 `needs_decision` 标记，验证也会失败。

## 连接 Sandbox

按 `Ctrl+C` 结束演示。在 Sandbox 中选择已为 USDT 配置以太坊测试地址的收款项目。只在服务器端设置以下环境变量。请勿在源代码、URL 或终端历史记录中保存密钥。

- `CRYPTANIO_API_KEY` — 有权在该项目中读取和创建账单的 `ck_test_…` 密钥。应用会拒绝 Live 密钥。
- `CRYPTANIO_PROJECT_ID` — 以字符串表示的 Sandbox 项目 ID。
- `CRYPTANIO_IDEMPOTENCY_KEY` — 为本次订单分配的唯一操作密钥，长度为 16 到 80 个字符，可使用 ASCII 字母、数字、连字符和下划线。首次发送请求前将密钥和请求一起保存。每张新订单都要使用不同的操作密钥。

重新启动服务器，并明确启用 Sandbox 模式。

```sh
CRYPTANIO_MODE=sandbox php -S 127.0.0.1:8052 -t guides/php-usdt-payments/public
```

点击 **Create test invoice**。在 Sandbox 账户中按 ID 找到账单，按账单全额模拟一笔已确认的付款。返回页面，点击 **Check status**。应用不会展示收款地址。**请勿转账。** Sandbox 中配置的收件人可能收到真实通知。

## 排查问题

如果提交表单后收到 `403` 或 `409`，请刷新页面。若出现 `502` 或 `unverified`，请在账户中检查项目、权限、测试地址和账单。如果创建账单时没有收到响应，请使用原来的操作密钥重发相同请求。超时后仍无法确定操作是否成功。

此开发服务器只适合在本机演示一笔订单。实际商店需要验证用户身份、持久化保存订单，并通过原子事务防止重复发货。Sandbox 无法证明真实付款已经到账。

[Cryptanio Wiki · 如何在自己的网站上接受 USDT 付款](https://cryptanio.com/zh/wiki/accept-usdt-payments-website/)
