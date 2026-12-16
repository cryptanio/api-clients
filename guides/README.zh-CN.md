# 集成指南

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[首页](../README.zh-CN.md) · [快速入门](../docs/zh-CN/quick-start.md) · [示例](../examples/README.zh-CN.md) · [Sandbox](../docs/zh-CN/sandbox.md)

先从各篇指南中的本地演示开始。请在仓库根目录运行命令。Node.js 24 LTS 无需额外安装依赖。演示使用本地数据，无需 API 密钥。

| 指南 | 所需工具 |
| --- | --- |
| [使用 Python 和 Flask 接受 ETH 付款](python-crypto-payments/README.zh-CN.md) | Python 3.10+ · Flask 3.1.3 |
| [使用 PHP 在以太坊上接受 USDT 付款](php-usdt-payments/README.zh-CN.md) | PHP 8.1+ · cURL · Python 3.10+ |
| [用 Telegram 机器人测试账单支付](telegram-payment-bot/README.zh-CN.md) | Node.js 24 |
| [通过签名 Webhook 确保同一订单只入账一次](webhook-order-confirmation/README.zh-CN.md) | Node.js 24 · SQLite |
| [在同一项目中监控多个钱包地址](wallet-monitoring/README.zh-CN.md) | Node.js 18+ |
| [从购物车到 USDT 账单](shopping-cart/README.zh-CN.md) | Node.js 24 |
| [使用 Cryptanio Pay 创建捐赠页面](crypto-donations/README.zh-CN.md) | Node.js 24 |
| [账单支付后开通 30 天访问权限](subscription-access/README.zh-CN.md) | Node.js 24 · SQLite |
| [实时显示付款事件](realtime-events/README.zh-CN.md) | Node.js 18+ |
| [测试到期前和到期后的付款](sandbox-payments/README.zh-CN.md) | Node.js 18+ |

## 运行十个示例及测试

Bash · Python 3.10+ · PHP 8.1+ · cURL · Node.js 24 LTS · [GitHub Actions](../.github/workflows/check.yml)

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r guides/python-crypto-payments/requirements.txt
python3 tests/docs.py
bash tests/guides.sh
```

**密钥只应保存在服务器上。切勿向测试地址转账。Sandbox 通知可能会发送给真实收件人。**
