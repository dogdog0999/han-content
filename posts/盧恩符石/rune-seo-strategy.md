---
title: 盧恩符石網站的 SEO 策略
date: 2026-12-15
category: 盧恩符石
tags: [SEO, 盧恩符石, JSON-LD, sitemap, 結構化資料, side project]
wordCount: 1300
readingTime: 5
excerpt: 占卜網站原本一打開就是算命畫面，搜尋引擎沒什麼文字可讀。這篇記我們補了哪些頁面、結構化資料和 sitemap，還沒有成效數據。
badge: SEO
cover: /bloger/images/_shared/rune-cover.webp
---

盧恩符石占卜網站（[rune-ai.corewise.me](https://rune-ai.corewise.me/)）一開始打開就是占卜畫面。那是互動的沉浸式體驗，對使用者很好，但搜尋引擎能讀到的文字很少。

這篇記我們為了讓人搜得到，實際改了哪些東西。

**目前沒有搜尋成效的數據，所以只寫做法，不寫成效。**

整體的做法可以分成三層：讓搜尋引擎找得到、看得懂，以及點進來之後用起來順。底下一條線是白帽，也就是只做搜尋引擎官方接受的做法。

<figure>
  <img src="/bloger/images/rune-seo-strategy/seo-strategy-overview.svg" alt="SEO 策略總覽：找得到（入口拆分、sitemap、robots.txt、乾淨網址與 canonical、內部連結）、看得懂（符石內容頁、h2 結構、JSON-LD、meta、多語系與白話命名）、用起來順（效能、視覺一致、CSP、單一入口），底下是四條白帽原則">
  <figcaption>這篇每一段對應圖裡的一格，最下面是我們自己守的四條原則。</figcaption>
</figure>

## 先把入口分成兩個

網站首頁（`rune-ai.corewise.me` 後面什麼都不加）原本直接進算命 app。
現在首頁是一頁介紹頁，有 H1「盧恩符石占卜」和一段 FAQ。
算命 app 搬到 `rune-ai.corewise.me/app`，用乾淨網址。

後面文中像 `/app`、`/runes/fehu` 這種開頭是斜線的寫法，都是接在網域後面的網址路徑。

導覽列只留兩項，一個動作只有一個入口，介紹頁負責被搜到，app 負責占卜。

<figure>
  <img src="/bloger/images/rune-seo-strategy/landing-hero.webp" alt="盧恩符石占卜介紹頁：星空背景、一顆符石、H1「盧恩符石占卜」與「開始占卜」按鈕，右上角只有「符石圖鑑」和語系選單">
  <figcaption>首頁。導覽列只有「符石圖鑑」和語系選單，主要動作是「開始占卜」。</figcaption>
</figure>

## 每顆符石一個頁面

24 顆 Elder Futhark 符石加 Wyrd 空白符石，各有一頁（例如 Fehu 的網址是 `rune-ai.corewise.me/runes/fehu`），再加一個圖鑑目錄頁（`/runes/`）。內容有詞源、北歐神話、感情／事業／財富三個面向，以及正位與逆位的解析，h2 標題照這個順序排。

這 25 頁不是手寫的。`scripts/generate-rune-pages.mjs` 從單一資料來源 `runes-data.js` 生成，要改內容就改資料再重跑，不去動 HTML。

<figure>
  <img src="/bloger/images/rune-seo-strategy/rune-page-fehu.webp" alt="Fehu 符石頁：頁首有麵包屑，下面依序是正位與逆位、感情事業財富三個面向、詞源與歷史、北歐神話連結、古代盧恩詩">
  <figcaption>Fehu 符石頁。正位、逆位、三個面向、詞源、神話、詩，各自是一個 h2。</figcaption>
</figure>

<figure>
  <img src="/bloger/images/rune-seo-strategy/runes-index.webp" alt="符石圖鑑目錄頁：Elder Futhark 24 個符石加 Wyrd 空白符石的卡片格狀列表">
  <figcaption>圖鑑目錄頁，每張卡片連到對應的符石頁。</figcaption>
</figure>

符石分組，原本用音譯的「弗雷阿特」，一般人看不懂也不會拿去搜，所以改成白話的「弗雷族」，第二組順便改用神祇名「海姆達爾族」。

## 乾淨網址與 canonical

Cloudflare Pages 會把 `.html` 用 308 轉到沒有副檔名的網址。
為了不讓同一頁有兩個網址，canonical、`og:url`、sitemap 和站內連結全部統一寫乾淨網址。

## 結構化資料 (JSON-LD)

| 頁面 | 放的類型 |
| --- | --- |
| 首頁 | WebSite、Organization、WebApplication（含免費 Offer）、FAQPage |
| 符石頁 | Article、BreadcrumbList、DefinedTerm（隸屬 DefinedTermSet） |

符石頁的 DefinedTerm 長這樣（節錄 Fehu）：

```json
{
  "@type": "DefinedTerm",
  "@id": "https://rune-ai.corewise.me/runes/fehu#term",
  "name": "Fehu（財富）",
  "termCode": "ᚠ",
  "inDefinedTermSet": {
    "@type": "DefinedTermSet",
    "name": "Elder Futhark",
    "url": "https://rune-ai.corewise.me/runes/"
  }
}
```

Article 用 `about` 指向這個 term，麵包屑也補成可以點。

## meta 與 sitemap 都由腳本產生

SEO、Open Graph、Twitter、favicon、PWA 這些 meta 集中在 `inject-meta.mjs` 和 `inject-home-seo.mjs` 生成，favicon 的 `<head>` 區塊抽成一個共用常數。`og:image` 用 1200×630 的橫圖（Article 的結構化資料另外附一張方圖），每頁的 description 各自客製。

sitemap 由 `generate-sitemap.mjs` 從同一份符石資料產出，共 28 個網址：

網址有首頁（`/`）、占卜 app（`/app`）、圖鑑目錄（`/runes/`）和 25 個符石頁。每個網址只帶 `lastmod`，取該頁來源檔最後一次 commit 的日期。

一開始我還寫了 `priority` 和 `changefreq`，後來拿掉了，因為 Google 不採用這兩個欄位，留著只會誤導維護者。

`robots.txt` 指向 sitemap；`_headers` 替占卜 app（`/app`）和首頁（`/`）分別設了 CSP。

<figure>
  <img src="/bloger/images/rune-seo-strategy/seo-structure.svg" alt="上半：runes-data.js 經 generate-rune-pages.mjs 產出 25 個符石頁與目錄頁，經 generate-sitemap.mjs 產出 28 個網址的 sitemap。下半：canonical、og:url、sitemap、站內連結都指向 /runes/fehu，/runes/fehu.html 以 308 轉過來">
  <figcaption>上半是資料到頁面與 sitemap 的流向，下半是每一頁只對外承認一種網址。</figcaption>
</figure>

## 語系與內部連結

介紹頁和符石頁有中英切換（資料裡也有日文），首頁依瀏覽器語言判斷，進 app 時用 `?lang` 把語系帶過去。
i18n 抽成共用的 `i18n-core`，語系的 key、偵測、記憶都只有一個來源。

內部連結的部分，首頁補了符石圖鑑的連結，符石頁之間互相連。

## SEO的部分

我們沒有去找搜尋引擎的漏洞，只守幾件事：

- 符石頁的內容是給人讀的（詞源、神話、解析），不是為了塞關鍵字另外寫一版。
- JSON-LD 只放頁面上看得到的內容。首頁 FAQPage 的 4 個問答，和頁面上顯示的 FAQ 是同一組。
- 引用的東西標出處，例如符石頁的盧恩詩註明是公共領域的歷史文獻（Anglo-Saxon Rune Poem）。
- 不買連結、不堆關鍵字、不藏文字。

## 其他心得

- 效能治理（基準線、長任務檢查）、介紹頁和符石頁對齊 app 的冷藍主色，以及 CSP 安全標頭，嚴格說不算 SEO，但頁面載入和呈現本來就會影響搜尋體驗，一併列在這裡。
- 內容頁從資料生成，比手維護 25 份 HTML 安全，網址、標題、結構化資料不會各改各的。
- 網址只留一種寫法，要在 canonical、sitemap、站內連結三處同時守住。
- 名詞盡量用搜尋的人會打的字，所以音譯改成了白話。

## 接下來想做（計畫，還沒做）

- 到 Search Console 看收錄與查詢的實際數據，再決定下一步。（提交 sitemap 與網址審查的實際操作，記在[另一篇](/bloger/posts/盧恩符石/rune-search-indexing/)。）
