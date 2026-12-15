# 网络与限制

[English](../limits.md) · **简体中文** · [Español](../es/limits.md) · [Português](../pt/limits.md) · [Deutsch](../de/limits.md) · [Français](../fr/limits.md) · [Русский](../ru/limits.md) · [한국어](../ko/limits.md) · [日本語](../ja/limits.md)

[首页](../../README.zh-CN.md) · [快速入门](quick-start.md) · [API 参考](api.md) · [示例](../../examples/README.zh-CN.md)

使用所选 API 主机上的 chains 获取其网络、资产、能力和确认数目录。出现在通用目录中并不保证网络在该环境启用，或支持所有操作。在 Account 中检查服务配额和预算；价格见定价页面。

已认证 REST 配额为无付费服务时每秒 10 个请求，有付费服务时 50 个，突发容量为 20/100。Live 密钥共享此配额。Sandbox 有独立的每秒 2 个请求、突发 4 个的配额。超额返回 429 及 Retry-After。服务配额与 API 速率限制各自独立。

[服务定价与配额](https://cryptanio.com/zh/pricing/)

[GET /v1/health 获取 API 健康状态](https://cryptanio.com/zh/docs/reference/get-health/) [GET /v1/chains 列出网络](https://cryptanio.com/zh/docs/reference/list-chains/)

[Sandbox](sandbox.md)

[错误与安全重试](errors.md)
