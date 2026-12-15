# 使用 Python 和 Flask 接受 ETH 付款

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[实战指南](../README.zh-CN.md) · [API 参考](../../docs/zh-CN/api.md) · [身份验证](../../docs/zh-CN/authentication.md) · [Sandbox](../../docs/zh-CN/sandbox.md) · [错误处理](../../docs/zh-CN/errors.md)

为一张售价 `0.01 ETH` 的工作坊门票制作付款页面。Flask 创建账单，在服务器上保存账单 ID，并核对付款是否与订单相符。无需钱包即可体验完整流程。

[app.py](app.py) · [checkout.html](templates/checkout.html) · [requirements.txt](requirements.txt) · [Python SDK](../../clients/python/README.zh-CN.md) · [本地测试](test_app.py)

## 无需密钥，在本地体验收款流程

需要 Python 3.10 或更高版本。请在仓库根目录下使用 POSIX 兼容的终端运行以下命令。首次安装会下载 Flask 3.1.3 及其依赖项。测试和演示无需提供密钥，也不会调用外部 API。

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 guides/python-crypto-payments/test_app.py
CRYPTANIO_MODE=demo python3 guides/python-crypto-payments/app.py
```

打开 `http://127.0.0.1:5051/`。点击 **Create test invoice**，状态变为 `pending`。依次点击 **Simulate payment** 和 **Check status**，状态仍为 `paid`。模拟操作在本地完成，不会转账或发货。

## 服务器如何核对账单

表单只提交操作名称和防止跨站请求伪造的令牌。价格、资产和网络由 Flask 指定。服务器进程只在内存中保存一笔订单，所有标签页和浏览器共用这笔订单。重启服务器即可重新体验本地演示。

在 Sandbox 模式下，服务器会先调用 `GET /v1/health`，确认响应中包含 `sandbox_v1` 后才使用密钥。SDK 通过 `POST /v1/invoices` 创建账单。点击 **Check status** 时，服务器使用已保存的 ID 调用 `GET /v1/invoices/{id}`。浏览器无法修改金额或将订单标记为已付款。

`wei()` 将 ETH 金额字符串的小数部分补齐至 18 位，得到以 wei 为单位的整数。`verify()` 将 `asked` 与订单价格比对，同时核对 `amount_raw` 和账单金额。刷新时的账单金额必须与创建时分配的金额相同。

服务器会核对账单 ID、项目、订单编号、网络、资产及 `sandbox: true` 标志。只有 `paid` 字段中的实收金额与 `amount_raw` 按最小单位计算完全相等时，才接受 `paid` 状态。部分付款、逾期付款和超额付款需要单独处理。如果账单金额低于订单价格，或付款带有 `needs_decision` 标记，验证也会失败。

## 连接 Sandbox

按 `Ctrl+C` 结束演示。在 Sandbox 中选择已为 ETH 配置以太坊测试地址的收款项目。只在服务器端设置以下环境变量。请勿在源代码、URL 或终端历史记录中保存密钥。

- `CRYPTANIO_API_KEY` — 有权在该项目中读取和创建账单的 `ck_test_…` 密钥。应用会拒绝 Live 密钥。
- `CRYPTANIO_PROJECT_ID` — 以字符串表示的 Sandbox 项目 ID。
- `CRYPTANIO_IDEMPOTENCY_KEY` — 为本次订单分配的唯一操作密钥，长度为 16 到 80 个字符，可使用 ASCII 字母、数字、连字符和下划线。首次发送请求前将密钥和请求一起保存。每张新订单都要使用不同的操作密钥。

重新启动服务器，并明确启用 Sandbox 模式。

```sh
CRYPTANIO_MODE=sandbox python3 guides/python-crypto-payments/app.py
```

点击 **Create test invoice**。在 Sandbox 账户中按 ID 找到账单，按账单全额模拟一笔已确认的付款。返回页面，点击 **Check status**。应用不会展示收款地址。**请勿转账。** Sandbox 中配置的收件人可能收到真实通知。

## 排查问题

如果提交表单后收到 `403` 或 `409`，请刷新页面。若出现 `502` 或 `unverified`，请在账户中检查项目、权限、测试地址和账单。如果创建账单时没有收到响应，请使用原来的操作密钥重发相同请求。超时后仍无法确定操作是否成功。

此开发服务器只适合在本机演示一笔订单。实际商店需要验证用户身份、持久化保存订单，并通过原子事务防止重复发货。Sandbox 无法证明真实付款已经到账。

[Cryptanio Wiki · 什么是付款账单](https://cryptanio.com/zh/wiki/shenme-shi-zhangdan/)
