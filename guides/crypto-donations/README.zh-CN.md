# 使用 Cryptanio Pay 创建捐赠页面

[English](README.md) · **简体中文** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[全部指南](../README.zh-CN.md) · [page.mjs](page.mjs) · [page.test.mjs](page.test.mjs) · [template.html](template.html)

一家社区印刷工作室正在为纸张和油墨筹款。你可以用这个静态页面介绍自己的项目，说明捐款将用于哪些方面。

## 在本地运行

请在仓库根目录运行命令。Node.js 24 LTS 无需额外安装依赖。演示使用本地数据，无需 API 密钥。

```sh
node guides/crypto-donations/page.mjs > preview.html
node --test guides/crypto-donations/page.test.mjs
```

在本地打开 `preview.html`。点击按钮只会展开说明，不会跳转到 Pay。在 `template.html` 中修改网页标题、主标题、正文和 `lang`，保留 `<!-- action -->` 标记。在 `page.mjs` 中修改按钮文字后重新生成文件。

## 打开真实的捐赠页面

Sandbox 不支持 Pay。请从控制台复制公开的捐赠链接，设置为 `CRYPTANIO_DONATION_URL`。使用完整的 `https://pay.cryptanio.com/d/<slug>` 地址，不要添加尾部斜杠、查询参数或片段。切勿填写 API 密钥或私人账单链接。

```sh
node guides/crypto-donations/page.mjs --link > donate.html
```

在本地打开 `donate.html`。现在按钮会跳转到公开的 Pay 页面。请对照控制台设置核对页面地址、收款人和可用的付款方式。无需转账。命令只会生成本地文件，不会发布页面。

[Cryptanio Wiki · 如何将加密货币捐赠直接收到自己的钱包](https://cryptanio.com/zh/wiki/zhijie-jieshou-jiamihuobi-juanzeng/)
