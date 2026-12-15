# Cryptanio Pay로 후원 페이지 만들기

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Русский](README.ru.md) · **한국어** · [日本語](README.ja.md)

[전체 가이드](../README.ko.md) · [page.mjs](page.mjs) · [page.test.mjs](page.test.mjs) · [template.html](template.html)

지역 인쇄 공방에서 종이와 잉크를 구입하기 위해 후원금을 모읍니다. 이 정적 페이지를 프로젝트에 맞게 바꾸고 후원금을 어디에 사용할지 설명하세요.

## 로컬 실행

저장소 루트에서 명령을 실행하세요. Node.js 24 LTS에서는 추가 패키지가 필요 없습니다. 데모는 로컬 데이터를 사용하며 API 키 없이 실행됩니다.

```sh
node guides/crypto-donations/page.mjs > preview.html
node --test guides/crypto-donations/page.test.mjs
```

컴퓨터에서 `preview.html`을 엽니다. 버튼을 누르면 Pay로 이동하지 않고 안내가 펼쳐집니다. `template.html`에서 페이지 제목, 본문 제목, 설명과 `lang`을 수정하고 `<!-- action -->` 표시는 유지하세요. `page.mjs`에서 버튼 문구를 바꾼 뒤 파일을 다시 생성합니다.

## 실제 후원 페이지 연결하기

Sandbox에서는 Pay를 사용할 수 없습니다. 계정의 공개 후원 링크를 `CRYPTANIO_DONATION_URL`에 복사하세요. `https://pay.cryptanio.com/d/<slug>` 주소를 그대로 사용하고 끝에 슬래시, 쿼리 매개변수나 프래그먼트를 붙이지 마세요. API 키나 비공개 청구서 링크를 넣지 마세요.

```sh
node guides/crypto-donations/page.mjs --link > donate.html
```

컴퓨터에서 `donate.html`을 엽니다. 이제 버튼을 누르면 공개 Pay 페이지로 이동합니다. 페이지 주소, 수신자 및 결제 수단이 계정 설정과 일치하는지 확인하세요. 실제 송금은 하지 마세요. 명령은 로컬 파일만 생성하며 페이지를 게시하지 않습니다.

[Cryptanio Wiki · 내 지갑으로 직접 암호화폐 후원을 받는 방법](https://cryptanio.com/ko/wiki/amhwahapye-huwon-batgi/)
