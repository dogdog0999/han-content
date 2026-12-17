---
title: 盧恩符石網站的搜尋收錄：Search Console 與 Bing 實際做了什麼
date: 2026-12-17
category: 盧恩符石
tags: [SEO, Search Console, Bing Webmaster Tools, sitemap, robots.txt, 盧恩符石, side project]
wordCount: 1500
readingTime: 6
excerpt: 站做好之後，要讓 Google 和 Bing 知道它存在。這篇記 2026-12-17 實際的操作、有意識沒做的事，以及目前還沒有任何流量這個事實。
badge: SEO
cover: /bloger/images/_shared/rune-cover.webp
---

上一篇寫了[盧恩符石網站為了被搜到改了哪些東西](/bloger/posts/盧恩符石/rune-seo-strategy/)，但那些都是「我這邊準備好了」。

搜尋引擎知不知道這個網站存在，是另一件事。

這篇記 2026-12-17 那天，我在 Google Search Console 和 Bing Webmaster Tools 實際做的事。

**先講現況：網站才剛提交，沒有任何搜尋流量，底下所有「成效」類的報表都還是空的。** 這篇只記操作，不記成效。

## Google：用網域資源驗證

在 Search Console 我建的是「網域」資源 `corewise.me`，不是只有單一網址的資源。網域資源只能用 DNS 驗證：在 Cloudflare DNS 加一筆 `TXT` 記錄就好，不用去動網站的程式碼。

它會涵蓋 `corewise.me` 底下所有子網域，但資料只有帳號擁有者看得到。

接著提交 sitemap（`https://rune-ai.corewise.me/sitemap.xml`）。Google 讀到 28 個網址，狀態「成功」，數字跟我們腳本產生的 28 個網址對得上。

<figure>
  <img src="/bloger/images/rune-search-indexing/gsc-sitemap-28-success.webp" alt="Search Console 的 Sitemap 頁面，已提交的 Sitemap 一列，狀態為成功，系統探索到的網頁為 28">
  <figcaption>sitemap 的狀態是「成功」，探索到 28 個網頁。「成功」只表示讀得到、解析得動，不表示這 28 頁都會被收錄。</figcaption>
</figure>

## 網址審查：從「不在 Google 服務中」到「在 Google 服務中」

sitemap 提交後，我用「網址審查」檢查了首頁、`/app` 和 `/runes/fehu` 三個網址。一開始三個都是「網址不在 Google 服務中」。以首頁來說，「發現方式」那欄寫的是未偵測到任何參照 Sitemap。

<figure>
  <img src="/bloger/images/rune-search-indexing/gsc-url-before-not-indexed.webp" alt="網址審查首頁的結果：網址不在 Google 服務中，網頁未編入索引，Google 無法辨識的網址，發現方式顯示未偵測到任何參照 Sitemap">
  <figcaption>前：首頁一開始是「不在 Google 服務中」。</figcaption>
</figure>

我對這三個網址按了「要求建立索引」。同一天稍後再看，狀態變成「網址在 Google 服務中」。

<figure>
  <img src="/bloger/images/rune-search-indexing/gsc-url-after-indexed.webp" alt="網址審查首頁的結果：網址在 Google 服務中，網頁已編入索引，HTTPS 網頁是透過 HTTPS 提供">
  <figcaption>後：同一天稍後，同一個網址變成「在 Google 服務中」。</figcaption>
</figure>

`/runes/fehu` 還多一行：偵測到 1 個有效的「導覽標記」，就是頁面上的 BreadcrumbList 結構化資料。

<figure>
  <img src="/bloger/images/rune-search-indexing/gsc-fehu-indexed-breadcrumb.webp" alt="/runes/fehu 的網址審查結果：網址在 Google 服務中，強化項目有 HTTPS 與導覽標記，偵測到 1 個有效項目">
  <figcaption>符石頁的麵包屑結構化資料，Google 認得，而且判定有效。</figcaption>
</figure>

**要注意：「在 Google 服務中」是「進了索引」，不是「搜得到、排得好」。** 它只代表這一頁有資格出現在搜尋結果裡。

## 其他報表：都還沒有資料

另外幾個報表我也點開看過，都是空的，這是新站該有的樣子：

- 「網頁」報表：顯示「資料處理中，請等約一天後再返回查看」。
- 「成效」：總點擊次數 0、曝光總數 0。
- 「網站使用體驗核心指標」：行動裝置與桌面都是「使用資料不足」。

<figure>
  <img src="/bloger/images/rune-search-indexing/gsc-performance-zero.webp" alt="Search Console 成效報表，總點擊次數 0、曝光總數 0，平均點閱率與平均排名都是非數值">
  <figcaption>成效：0。所以這篇不寫任何成效。</figcaption>
</figure>

<figure>
  <img src="/bloger/images/rune-search-indexing/gsc-cwv-insufficient-data.webp" alt="Search Console 的核心指標報表，行動裝置與桌面都顯示此裝置類型於過去 90 天內的使用資料不足">
  <figcaption>Search Console 的核心指標要靠 Google 自己蒐集的真實使用資料，新站還沒有。</figcaption>
</figure>

## Bing：只加一個網站，不用匯入

Bing Webmaster Tools 有個「從 Google Search Console 匯入」的捷徑，我刻意沒用。

原因是匯入會給 Bing 整個網域的唯讀權限，這邊採手動加 `https://rune-ai.corewise.me/` 這一個網站。

驗證用 DNS 的 `CNAME` 記錄，而且在 Cloudflare 那邊是**只走 DNS、不開 Proxy**。一次驗證成功，再提交同一份 sitemap。

<figure>
  <img src="/bloger/images/rune-search-indexing/bing-sitemap-processing.webp" alt="Bing Webmaster Tools 的 Sitemaps 頁面：有錯誤的 sitemap 0、有警告的 sitemap 0、已發現的網址 0，sitemap 狀態為 Processing，下方有提交成功的訊息">
  <figcaption>Bing 的狀態是 Processing，已發現的網址 0，也就是還沒開始讀。畫面上的提交日期是 12/16，跟我操作的日期差一天，我猜是時區，沒有去查證。</figcaption>
</figure>

到目前為止 Bing 這邊就是「已提交、等待中」。

## 有意識沒做的事

- **工作室網站 `corewise.me` 不提交。** 它是另一個 repo，現在公開，沒有 `noindex` 也沒有 sitemap，所以可能被自行收錄。
  要不要加 `noindex` 還沒決定，先標「待確認」。
- **多語系先不做獨立網址。** 繁中、英文、日文現在是同一個網址，用前端 JavaScript 換字；初始 HTML 是繁體中文，也沒有 `hreflang`。
  結果就是搜尋引擎只收得到繁中版，英文和日文的價值目前只在使用者進站之後。我決定先看繁中的收錄與流量，再決定要不要經營日文、英文市場。
- **Cloudflare 的 AI Crawl Control 與 Bot Fight 不使用。** 不是它們不好，是我不想讓「誰能抓」同時有兩個正本：一份在 repo 的 `robots.txt`，一份在 Cloudflare 後台。

## robots.txt：只擋純訓練用的爬蟲

AI 爬蟲這件事，我的原則是**只擋「純訓練用」的，搜尋與引用都放行**，因為符石頁本來就是為了被搜到、被引用才做的。

| 處理 | 標記 |
| --- | --- |
| 擋 | `GPTBot`、`ClaudeBot`、`Google-Extended`、`Applebot-Extended`、`meta-externalagent`、`CCBot` |
| 放行（搜尋、AI 搜尋引用） | `Googlebot`、`Bingbot`、`OAI-SearchBot`、`Claude-SearchBot`、`PerplexityBot` 等 |
| 放行（使用者請 AI 代抓頁面） | `ChatGPT-User`、`Claude-User`、`Perplexity-User` |
| 放行（社群分享預覽） | `facebookexternalhit` |


這份只是君子協定。守規矩的爬蟲會照做，惡意的照抓。各家也會改名或新增標記，所以清單得定期對照官方文件。

## 順帶一提：效能與真實訪客數字

收錄之前還做了一輪效能工作，細節都記在 repo 的治理文件裡，這裡只列做了什麼：

- 符石縮圖：首頁的小圖原本載 1024px 的原圖，改成 256px 的 webp 衍生圖，合計約 1.9MB 降到約 214KB。
- 第三方腳本改成同源提供，不再從 CDN 載入。
- 22 支 CSS 在輸出時內嵌成一支。
- 靜態圖片、音檔的快取規則整理成 30 天。

真實訪客的數字來自 Cloudflare Web Analytics（排除機器人），LCP 的 p75 約 1.6 秒，INP 的 p75 是 200 毫秒，CLS 是 0。

<figure>
  <img src="/bloger/images/rune-search-indexing/cf-web-analytics-vitals.webp" alt="Cloudflare Web Analytics 概覽，過去 24 小時訪問 16、頁面檢視 16，核心 Web 重要指標 LCP 1,624 毫秒、INP 200 毫秒、CLS 0，皆為 P75">
  <figcaption>過去 24 小時只有 16 次訪問，所以 p75 只能當參考。INP 的 200 毫秒剛好落在「良好」門檻上。</figcaption>
</figure>

**樣本只有十幾筆，這幾個數字沒辦法當結論。** 我自己用 Playwright 和 curl 測試也會留下紀錄，所以看這張圖時要記得開「排除機器人」。

## 接下來

約 2026-12-31 回 Search Console 看「網頁」報表，哪些收錄、哪些沒收、原因是什麼；Bing 看已發現的網址數。我在 repo 裡留了一張記錄表，每次檢查加一列。如果有沒被收錄的頁面，就看 Search Console 給的原因再決定要修什麼。
