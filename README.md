# han-content

HAN 部落格的**文章與圖片**。這裡只放內容:一篇文章一個 Markdown 檔,圖放在 `images/`。

> **這個 repo 是公開的。** 所有檔案、所有歷史都看得到,不要放金鑰、個資或還沒準備公開的草稿。刪掉的檔案仍會留在 git 歷史裡。

## 目錄

```
posts/<分類>/<slug>.md          文章。資料夾名 = 分類(category),檔名 = slug
images/<slug>/<檔名>             這篇文章用的圖、GIF、SVG
images/_shared/<檔名>            多篇文章共用的圖(例如同一系列共用的封面)
```

- 文章網址是 `/bloger/posts/<分類>/<slug>/`。**搬分類或改檔名,網址就會變,舊網址不轉址。**
- 圖放在以文章 slug 命名的資料夾裡,文章用絕對路徑引用:`/bloger/images/<slug>/<檔名>`。
- 檔名只用小寫英文、數字、連字號、底線、點。資料夾只能一層。
- 圖建議 1MB 以內。影片原則上不放這裡(進了 git 歷史就拿不掉),必要時 10MB 以內。
- 引用的圖不存在時不會破圖:封面會退回預設縮圖,內文的圖會顯示站台預設圖。

## 文章 frontmatter

```yaml
---
title: 文章標題
date: 2026-12-01
category: 架構筆記          # 必須等於所在的資料夾名
tags: [AI, CI/CD]           # 標籤不分大小寫(AI 與 ai 是同一個),請統一寫法
excerpt: 一兩句摘要
---
```

| 欄位 | 必填 | 說明 |
|---|---|---|
| `title`、`date`、`category` | 是 | `date` 寫成 `2026-12-01` |
| `tags`、`excerpt` | 否 | |
| `wordCount`、`readingTime` | 每篇固定格式 | 頂部顯示「約 N 字 · 閱讀約 N 分鐘」,依內文算出,不要手填 |
| `cover` | 否 | 封面圖,`/bloger/images/<slug>/<檔名>`;同系列共用就放 `images/_shared/` |
| `badge` | 否 | 縮圖上的小標籤,例如 `AI`、`CI`;不填會自動取 |
| `pinned` | 否 | `true` = 釘到首頁。最新一篇當頭條,其餘填滿精選列,最多顯示 9 篇 |
| `isoPage` | 否 | `true` = 獨立頁:有網址,但不列在首頁、分類、標籤與搜尋 |
| `status` | 否 | `published`(預設)或 `archived`(已下架) |

## 下架

在 frontmatter 加上 `status: archived`,push 後該篇不會上站、網址變 404,檔案仍留在 repo。改回 `published`(或刪掉那一行)就會重新上站。這只是不上站,**不是把內容藏起來**,原始檔與歷史對所有人仍然公開。

## 發佈

push 到 `main` 就會自動發佈,約半分鐘上線。一篇含圖的文章,把 `.md` 和圖放進同一個 commit 一起 push 即可。

站台建置時會檢查 frontmatter:欄位缺漏、`status` 打錯、資料夾與 `category` 不一致等錯誤會讓這次佈署失敗,站上維持上一個正常的版本。圖片缺圖、擺放、檔名、大小與字數欄位不符只會提醒,不會擋。

## 授權

文章、日記與圖片(HAN 自己撰寫與製作的部分)以 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.zh_TW) 授權:可以分享(轉載、引用整篇),但要標示出處(姓名標示)、不得用於商業目的(非商業性)、不得改作(禁止衍生)。完整條文見 [`LICENSE`](LICENSE)。

文章與日記中引用的第三方內容(他人服務的畫面截圖、商標、引述的文字與素材)不在這個授權範圍內,仍屬原權利人所有。
