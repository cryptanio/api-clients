# Cryptanio Pay で寄付ページを作成する

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [한국어](README.ko.md) · **日本語**

[ガイド一覧](../README.ja.md) · [page.mjs](page.mjs) · [page.test.mjs](page.test.mjs) · [template.html](template.html)

地域の印刷工房が紙とインクの購入費を募っています。この静的ページを自分のプロジェクトに合わせて変更し、寄付の使い道を説明しましょう。

## ローカルで実行する

コマンドはリポジトリのルートで実行します。Node.js 24 LTS では追加パッケージは不要です。デモはローカルデータを使用し、API キーなしで動作します。

```sh
node guides/crypto-donations/page.mjs > preview.html
node --test guides/crypto-donations/page.test.mjs
```

手元の環境で `preview.html` を開きます。ボタンを押すと Pay に移動せず、説明が表示されます。`template.html` のタイトル、見出し、本文、`lang` を変更し、`<!-- action -->` はそのまま残します。`page.mjs` のボタンの文言も変更してからファイルを再生成します。

## 実際の寄付ページに接続する

Sandbox では Pay を利用できません。管理画面から公開用の寄付リンクをコピーし、`CRYPTANIO_DONATION_URL` に設定します。`https://pay.cryptanio.com/d/<slug>` の形式を守り、末尾のスラッシュ、クエリ、フラグメントは付けません。API キーや個別の請求書リンクを入力しないでください。

```sh
node guides/crypto-donations/page.mjs --link > donate.html
```

手元で `donate.html` を開きます。ボタンのリンク先は公開の Pay ページです。ページのアドレス、受取人、利用できる支払い方法を管理画面の設定と照合します。確認のための送金は不要です。このコマンドはローカルファイルを作成するだけで、ページを公開しません。

[Cryptanio Wiki · 自分のウォレットで暗号資産の寄付を直接受け取る方法](https://cryptanio.com/ja/wiki/kasotsuka-kifu-uketori/)
