---
title: 幫盧恩占卜站做一輪 Cloudflare 資安防護
date: 2026-12-16
category: 盧恩符石
tags: [Cloudflare, 資安, Workers]
wordCount: 600
readingTime: 3
excerpt: 我的盧恩占卜站放在 Cloudflare 上，後面接了 LLM。這次把防護盤點一輪，也記下看到機器人流量之後，我決定先不做的事。
badge: CF
cover: /bloger/images/_shared/rune-cover.webp
---

盧恩符石占卜的小站，前端放 Cloudflare Pages，API 是一支 Cloudflare Worker，解讀的部分會呼叫 LLM。

API 後面接著 LLM，就不能像純靜態站那樣隨便放著，誰都能打、打多快都沒人管的話，算力會被白白耗掉。所以我把防護從頭盤點了一遍。

外部工具掃出來的結果是這樣：

<figure>
  <img src="/bloger/images/cloudflare-security-rune-ai/securityheaders-a-plus.png" alt="securityheaders.com 對 rune-ai 前端首頁的掃描結果，評級 A+，六個安全標頭全部打勾。">
  <figcaption>securityheaders.com 對前端首頁的掃描，A+。這是公開的第三方工具，誰都能自己去掃。</figcaption>
</figure>

## 做了哪些

**安全標頭。** HSTS、`nosniff`、防被嵌進別人頁面的設定、Referrer 與瀏覽器權限的限制，前端和 API 兩邊都帶同一套，連 404 的回應也不例外。CSP 依頁面分開給，每一頁只開它用得到的。

HSTS 是告訴瀏覽器「這個網域以後一律走 HTTPS」，但瀏覽器要先連過一次才學得到。preload 是再往前一步：把網域登記進瀏覽器內建的清單，連第一次造訪都強制 HTTPS。我沒有加 preload，因為登記之後要移除得另外申請、再等各家瀏覽器更新，這個小站不值得背這個成本。

**CORS。** 只放行名單內的來源，不在名單內就直接拒絕，而且不帶憑證。

**限流。** 分兩層。Worker 裡自己算一層，不同類型的請求各算各的；Cloudflare 邊緣再加一條 WAF 的限速規則，超過就封鎖。第二層的用意是保險，Worker 的程式哪天寫壞了，邊緣那條還在，請求也根本到不了 Worker。

這些原本散在程式碼和設定裡，我另外寫了一份管理正本：威脅模型、控制清單、出事怎麼處理。原本的資料治理文件也順手去重，同一件事只留一個寫法。

## 看流量

做完之後我到 Cloudflare 的 Security Analytics 看過去 24 小時：

<figure>
  <img src="/bloger/images/cloudflare-security-rune-ai/cf-analytics-24h.png" alt="Cloudflare Analytics 過去 24 小時的請求活動圖，總計 2.28k，已由 Cloudflare 緩解 6。">
  <figcaption>24 小時約 2.28k 個請求，被 Cloudflare 擋下的只有 6 個。</figcaption>
</figure>

熱門來源 IP 扣掉我自己的，前幾名多半是雲端機房的網段。看到這個很容易就想說「是機器人」，但我想老實講，這只是推論。機房 IP 也可能是某個人的 VPN，要坐實得再看 User-Agent 和請求的路徑。

新網域一上線，憑證透明度的公開紀錄就有人在看，有人敲是常態。

目前被擋的只有 6 個，沒有造成實質損失，我決定先不額外加 UA 與路徑的日誌，等哪天狀況變了再回頭做。

<figure>
  <img src="/bloger/images/cloudflare-security-rune-ai/rune-ai-home.jpg" alt="rune-ai 前端首頁：深藍星空背景，中間一顆發光符石，標題「盧恩符石占卜」與「開始占卜」按鈕。">
  <figcaption>被保護的這個站長這樣。</figcaption>
</figure>
