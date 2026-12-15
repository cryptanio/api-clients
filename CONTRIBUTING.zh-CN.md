# 参与贡献

[English](CONTRIBUTING.md) · **简体中文** · [Español](CONTRIBUTING.es.md) · [Português](CONTRIBUTING.pt.md) · [Deutsch](CONTRIBUTING.de.md) · [Français](CONTRIBUTING.fr.md) · [Русский](CONTRIBUTING.ru.md) · [한국어](CONTRIBUTING.ko.md) · [日本語](CONTRIBUTING.ja.md)

[首页](README.zh-CN.md) · [快速入门](docs/zh-CN/quick-start.md) · [API 参考](docs/zh-CN/api.md) · [示例](examples/README.zh-CN.md)

公共方法应与 OpenAPI 一致。请提供本地测试、更新九种语言的文档并说明预期结果。示例仅使用模拟数据。

分享报告、日志或截图前请移除密钥、Webhook 密钥、买家链接、账号及交易数据。立即吊销泄露的密钥。

## 本地测试

测试使用本地 HTTP 服务器和模拟数据，无需 Cryptanio 账号或 API 密钥。

Python 3.10+ · Node.js 24.3+ · TypeScript 5.9 · PHP 8.1+ (cURL) · Go 1.22+ · Rust (Cargo) · JDK 17+ · .NET 10 · Bash 3.2+ · ShellCheck · curl 8.4+ · jq 1.6+

```sh
python3 tests/docs.py
bash tests/run.sh
```

Python + Node.js

```sh
bash tests/run.sh python node
```

OpenAPI 3.1

```sh
python3 -m venv .venv
.venv/bin/pip install openapi-spec-validator==0.9.0
.venv/bin/openapi-spec-validator openapi/openapi.json
```

[安全](SECURITY.zh-CN.md) · [MIT](LICENSE)
