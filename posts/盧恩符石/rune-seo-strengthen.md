---
title: 盧恩符石網站的 SEO：七個面向，哪些做了、哪些還只是原則
date: 2026-12-17
category: 盧恩符石
tags: [SEO, GEO, 結構化資料, 技術 SEO, 盧恩符石, side project]
wordCount: 2000
readingTime: 8
excerpt: On-page、內容架構、搜尋意圖、Semantic SEO、Technical SEO、Off-page、GEO，逐項記做了什麼、為什麼、怎麼驗證，並且分清楚哪些真的做了、哪些只是原則或待做。
badge: SEO
cover: /bloger/images/_shared/rune-cover.webp
---

SEO 這個詞底下什麼都能塞。
我整理盧恩符石網站（[rune-ai.corewise.me](https://rune-ai.corewise.me/)），做的SEO面向。

所以這篇拆成七個面向，每一項都標清楚狀態：

- **【已做】**：可以在 repo 或正式站驗證到。
- **【原則】**：是我的做法或觀察方法，沒有資料佐證。
- **【待做】**：還沒做，或是還沒查證。

收錄的操作記錄在[另一篇](/bloger/posts/盧恩符石/rune-search-indexing/)，更早的[網站改動清單](/bloger/posts/盧恩符石/rune-seo-strategy/)也可以對照。
**目前網站沒有任何搜尋流量，這篇不談成效。**

| 面向 | 狀態 | 一句話 |
| --- | --- | --- |
| On-page | 已做 | 每頁有自己的 title、description、唯一的 H1 |
| 內容架構 | 已做 | 介紹頁、app、圖鑑、25 個符石頁，互相有連結 |
| 搜尋意圖 | 原則、待做 | 沒有關鍵字資料，目前是我的推測 |
| Semantic SEO | 已做（部分） | JSON-LD，內容與頁面上看得到的一致 |
| Technical SEO | 已做 | canonical、乾淨網址、sitemap、robots、預渲染 |
| Off-page | 原則 | 只有觀察方法，沒有做任何站外推廣 |
| GEO | 已做（部分）、待做 | 爬蟲政策與可引用的內容已做，成效無從驗證 |

## On-page：每一頁都說自己是什麼

**【已做】** 首頁有唯一的 H1「盧恩符石占卜」，每個符石頁也各有一個 H1。title 和 description 每頁各寫各的。

首頁和 `/app` 我特別留意：兩頁的 title、description 刻意不同，不然會拿同一批關鍵字互搶。首頁是「盧恩符石占卜 | 免費 AI 解讀 · Rune Divination」，`/app` 是「開始占卜｜盧恩符石四石牌陣 · 免費 AI 解讀」。社群分享圖（`og:image`）是 1200×630，宣告的寬高等於檔案實際尺寸。

驗證的話，對正式站 `curl` 就能看到 `<title>`、`<h1>` 和 `rel="canonical"`。repo 裡的 `tests/seo-meta.test.cjs` 另外守著兩頁的 title、description 不能相同，也守著 `og:image` 的尺寸。

**要注意：** 英文與日文是前端換字，初始 HTML 只有繁體中文，搜尋引擎看到的都是中文版。

## 內容架構：入口分開，符石頁由資料生成

**【已做】** 網址分成三種角色：`/` 是介紹頁，負責被搜到；`/app` 是占卜 app，負責使用；`/runes/` 是圖鑑目錄，底下有 25 個符石頁（24 個 Elder Futhark 符石加 Wyrd 空白符石）。

首頁直接連到 25 個符石頁；符石頁有麵包屑回圖鑑、25 顆符石的列表，還有「上一個、下一個符石」。這些連結都在初始 HTML 裡，不用跑 JavaScript 就看得到。

符石頁是 `scripts/generate-rune-pages.mjs` 從 `runes-data.js` 生成的，標題、網址、結構化資料不會各改各的。

驗證的話，`curl` 首頁數 `/runes/` 的連結就行，或對照 sitemap 的 28 個網址（首頁、`/app`、圖鑑目錄，加 25 個符石頁）。

## 搜尋意圖：目前只有假設

**【原則、待做】** 這一段我老實講：**我沒有做過關鍵字研究，也沒有搜尋量的資料。**

頁面和意圖的對應是我用常識推的。「Fehu 是什麼意思」「Fehu 逆位」這類查詢對應符石頁，頁面照這種問法排，正位、逆位、感情、事業、財富各是一個 h2。「免費線上盧恩占卜」這類對應首頁和 `/app`，`/app` 的描述寫的是「立即取得免費 AI 解讀。無需註冊。」

**要驗證只有一條路：等 Search Console 的「成效」報表有資料，看實際是哪些查詢字詞帶來曝光。** 今天那裡是 0，所以這一段先停在原則。
repo 裡固定的 8 題提示詞是用來抽測 AI 搜尋的，不是關鍵字研究。

## Semantic SEO：結構化資料只說頁面上看得到的

**【已做（部分）】** 首頁的 JSON-LD 有 WebSite、Organization、WebApplication、FAQPage。符石頁有 Article、BreadcrumbList、DefinedTerm（隸屬 DefinedTermSet）和 FAQPage。Article 用 `about` 指向頁內的 DefinedTerm，作者與發佈者是 Organization，`sameAs` 指向工作室網站。

我守一條原則：**結構化資料必須跟頁面上看得到的一致。** 符石頁的 FAQ 有 6 題，每題的問與答都跟頁面可見文字逐字相同，`tests/rune-faq.test.cjs` 會比對，不一致測試就紅。

驗證上，Search Console 的網址審查看得到一項：Google 偵測到 `/runes/fehu` 有 1 個有效的導覽標記 (BreadcrumbList)。

<figure>
  <img src="/bloger/images/rune-seo-strengthen/gsc-fehu-indexed-breadcrumb.webp" alt="/runes/fehu 的網址審查結果：網址在 Google 服務中，強化項目有 HTTPS 與導覽標記，偵測到 1 個有效項目">
  <figcaption>能直接驗證的只有麵包屑這一項。其他類型 Google 有沒有採用，我目前沒有證據。</figcaption>
</figure>

**沒做的：** 沒有把這些「實體」連到維基資料之類的外部知識庫，`sameAs` 目前只有工作室網站。FAQPage 我也不預期它會讓搜尋結果出現特殊版面，要等實際資料才知道。

## Technical SEO：讓爬蟲拿到乾淨、一致的東西

**【已做】**

- **乾淨網址與 canonical：** canonical、`og:url`、sitemap、站內連結都用沒有 `.html` 的網址，`/runes/fehu.html` 實測會 308 轉到 `/runes/fehu`。
- **sitemap：** 28 個網址，`lastmod` 取該頁來源檔最後一次 commit 的日期，不是「今天」；全部寫今天，等於說每頁每次都改了，久了這欄會被忽略。
- `changefreq` 與 `priority` Google 不採用，所以不寫（更早那篇文章提過，後來拿掉了），`tests/sitemap-lastmod.test.cjs` 會檢查。
- **robots.txt：** 全站放行，只擋測試目錄，並指向 sitemap。
- **預渲染：** 符石頁的正位、逆位、FAQ、資料來源都在初始 HTML 裡，不靠 JavaScript；`<html lang="zh-Hant">`。

驗證可以自己跑：

```bash
curl -sI https://rune-ai.corewise.me/runes/fehu.html | head -1   # 308
curl -s https://rune-ai.corewise.me/runes/fehu | grep -o 'rel="canonical"[^>]*'
curl -s https://rune-ai.corewise.me/sitemap.xml | grep -c '<loc>'   # 28
```

Search Console 讀到 28 個網址、狀態「成功」，是另一個旁證。

**沒做的：** 沒有 `hreflang`，也沒有獨立的語言網址。這是 2026-12-17 決定「先不做」，等收錄數據出來再說。載入速度的真實訪客數字，樣本只有十幾筆，放在收錄那一篇。

## Off-page：只有觀察方法

**【原則】** 這一塊我**什麼都沒做**：沒有買連結，也沒有做外部推廣，所以只能寫「之後怎麼看」。

Search Console 有「連結」報表，Bing Webmaster Tools 有「Backlinks」，都能看到有哪些外部網站連到本站。我會看有沒有**自然出現**的連結、連過來的是哪一頁，再看來源才下判斷。
新站連結少是正常的，一兩條不代表什麼。

這次我沒有打開這兩個報表，手上沒有任何連結數據可以寫。
唯一跟「外部」沾上邊的是 `sameAs` 指向工作室網站，那是我自己宣告的關係，不是別人給的連結。

## GEO：讓 AI 搜尋有東西可引用，但還不知道有沒有用

GEO 是 Generative Engine Optimization，讓 ChatGPT、Perplexity、Google 的 AI 回答這類生成式搜尋，有機會引用你的頁面。

**【已做】**

- **爬蟲政策：** `robots.txt` 只擋純訓練用的標記（`GPTBot`、`ClaudeBot`、`Google-Extended`、`Applebot-Extended`、`meta-externalagent`、`CCBot`），搜尋、AI 搜尋引用、使用者代抓都放行。
  `Google-Extended` 不影響 Google 搜尋收錄，但也**不能**用來控制 AI 總覽或 AI 模式，那要用 Search Console 的另一個設定。
- **內容可被引用：** 符石頁有常見問題與「資料來源與說明」，寫明詞源和符石詩來自公共領域的歷史文獻（盎格魯撒克遜、挪威、冰島三首盧恩詩），並標明正逆位與感情事業財富的解讀是現代的占卜詮釋，不是古代文獻；Article 有 `datePublished`。
- **抓得到：** 用 `OAI-SearchBot`、`Claude-SearchBot`、`PerplexityBot`、`Googlebot` 的 User-Agent 請求 `/runes/fehu`，都回 200 且帶 FAQPage。**這只驗證了 User-Agent，不代表真實爬蟲的來源 IP 也會通過。**

**【原則】** repo 裡有一份追蹤文件：固定 8 題提示詞，用未登入、無痕視窗問各家 AI，記錄有沒有引用本站、引用哪一頁、沒引用時它引用了誰。每月同一天檢查一次。基準是：網站才剛提交，AI 引用「預期為零」。

**【待做 / 待確認】** 沒有 `llms.txt`（`/llms.txt` 回 404），我也還沒評估要不要做。目前沒有任何證據顯示被哪個 AI 引用過，第一次抽測排在 2026-12-31 前後。

**GEO 做的事，大部分跟一般 SEO 重疊**（內容清楚、可被爬、有出處）。FAQ 和資料來源都是用既有的符石資料生成，沒有另外寫一份給 AI 看的文案。

## 小結

On-page、內容架構、Technical SEO 是確實做完、可以驗證的；Semantic SEO 與 GEO 做了一部分，成效無從驗證；搜尋意圖與 Off-page 目前只是原則。

2026-12-31 會回頭看一次收錄報表和 AI 引用抽測，有資料再補。
