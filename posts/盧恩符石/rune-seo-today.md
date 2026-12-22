---
title: 盧恩符石-中文頁被收錄成英文，SEO 跟著改了一輪
date: 2026-12-23T02:20:00
category: 盧恩符石
tags: [SEO, GEO, 多語系, hreflang, llms.txt, 盧恩符石, side project]
wordCount: 900
readingTime: 4
excerpt: 盧恩占卜站的中文符石頁，在 Google 上顯示的是英文。這次改了網址、標題和給 AI 讀的部分，有沒有效要幾週後才知道。
badge: SEO
cover: /bloger/images/_shared/rune-cover.webp
---

[rune-ai](https://rune-ai.corewise.me/) 是一個盧恩占卜站，除了線上占卜，每顆符石也有一頁介紹。站不大，SEO 的做法是標題寫大家會搜的詞，上線後看數字再決定改哪裡。

[補頁面](/bloger/posts/盧恩符石/rune-seo-strategy/)和[請 Google 收錄](/bloger/posts/盧恩符石/rune-search-indexing/)之前寫過，這次是 12/22 改的部分。

## 中文頁被收錄成英文

12/22 在 Google 用 `site:` 查這個站被收了哪些頁，首頁是中文，符石頁的標題和摘要卻是英文。

原因是網頁照瀏覽器語言換字。中文瀏覽器打開看到中文，Google 的爬蟲（自動讀網頁的程式）是英文環境，拿到的就是英文版，用中文搜的人自然很難找到這些頁面。下圖用 Fehu（財富）這一頁當例子。

<p><img src="/bloger/images/rune-seo-today/language-urls.svg" alt="以 Fehu 符石頁為例。改前只有一個網址 /runes/fehu，照瀏覽器語言換字，中文瀏覽器看到中文，Google 爬蟲看到英文。改後有 /runes/fehu、/en/runes/fehu、/ja/runes/fehu 三個網址，分別固定中文、英文、日文"></p>

現在繁中、英文、日文各有自己的網址，文字直接寫在網頁裡，不再看瀏覽器語言。三個版本之間用 `hreflang` 標起來，告訴 Google 它們是同一頁的不同語言。

12/17 [那篇](/bloger/posts/盧恩符石/rune-seo-strengthen/)才寫多語系先不做，五天後就改了。中文摘要有沒有變回來，還要等 Google 重新抓。

## 標題寫大家會搜的詞

改版前的 Search Console（Google 給站長看搜尋成效的工具）顯示，12/15 到 12/20 這六天，整個站在搜尋結果出現 396 次，只被點 3 次。其中 Fehu 那一頁出現 143 次，平均排在第 7 名左右，也只有 1 次點擊。

看得到卻沒人點，可以先從標題下手。相關搜尋多半寫「盧恩符文」，查詢字詞裡也有「招財符文」；原本的標題只寫「符石」，沒提招財，所以 Fehu 這一頁改成右邊這樣。

<p><img src="/bloger/images/rune-seo-today/fehu-title.svg" alt="介紹 Fehu（財富）那一頁的標題。改前：費胡（Fehu）符石意義｜盧恩符石完整解析。改後：Fehu 盧恩符文意義｜招財、財運、正位逆位（費胡）"></p>

英文和日文版也補上財富、金運。標題只改這一頁，其他符石不動，之後才有得比；不過同一天符石頁的內文也改過，比的時候要算進去。

## 指南一週最多一篇

最近有人在傳「掌心招財符」，說是盧恩符文組的，所以寫了第一篇指南[招財盧恩符文組合](https://rune-ai.corewise.me/guides/wealth-bind-runes)，並寫明哪些是現代創作。

原本想過組合文一天一篇，後來改成一週最多一篇。24 個符文兩兩配就有 276 種，天天寫很容易變成只換名字的文章，而 Google 的[垃圾內容政策](https://developers.google.com/search/docs/essentials/spam-policies)針對的正是為了排名大量產出的頁面。第一篇先放四週，沒起色就不寫同類的。

## 讓 AI 也讀得到

爬蟲規則上週就定了：搜尋和 AI 引用可以抓，訓練模型的請它不要抓。這次多放一個 `llms.txt`，是給 AI 工具看的站內目錄。不過 [Google 寫明搜尋會忽略它](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)，不期待有什麼效果。

另外試了一次 AI 會不會引用本站。用沒登入的 ChatGPT 開搜尋，問 8 個問題，像「盧恩符石 Fehu 是什麼意思」「免費線上盧恩占卜」，最後一題直接打網址。8 個回答都沒有引用本站，打網址那題還把它認成別家公司。

網站 12/17 才送給搜尋引擎，沒被引用不意外。之後每個月拿同一組問題再問。

## 接下來

12/31 看 Google 收了哪些頁，1 月 19 日之後看 Fehu 和招財那篇的曝光、排名有沒有動。這次改的有沒有用，到那時候才知道。
