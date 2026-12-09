---
title: 這個小站，原來已經疊了八層快取
date: 2026-12-09T09:00:00
category: 架構筆記
tags: [快取, Cache, 成本, Cloudflare, embedding, R2]
wordCount: 800
readingTime: 3
excerpt: 線上服務打一次要花一次錢，我把能省的都做成快取——盤點一輪才發現，這個小站已經疊了八層。
badge: Cache
---

當開始用線上服務資源時，只有最少的成本要做到效益最大化，就開始需要評估哪邊該做節流、哪邊可以不用重複載入。 一方面是省錢、一方面也是為了效能改善。

打一次 NVIDIA 的 embedding、叫一次 Claude 寫腳本、配一次 Google TTS,背後都是真的錢或真的額度，不是自己電腦的 CPU 時間可以隨便重算。
陸陸續續接了幾個線上服務，每次的反應幾乎都一樣:這筆資料，能不能不要每次都重新要一次。

最近把這個部落格跟它身後掛的幾個 Cloudflare Worker 攤開來看一輪，想確認到底疊了幾層。下面這段是從 GitHub Actions 的 log 直接抓下來的，不是截圖:

```
> node search/build-index.mjs
[build-index] Found 20 publishable post(s).
[build-index] Embedded batch 1 (1/1)
[build-index] Done. 19 cached, 1 newly embedded, dim=2048, model=nvidia/nemotron-3.5-embed-1b.
```


## 盤點一輪

攤開來看，其實分兩種時機:**建置期**(CI 跑的時候省)跟**執行期**（訪客在用時省）。

| 時機 | 機制 | 位置 | 省的是什麼 |
|---|---|---|---|
| 建置期 | Astro 雜湊檔名 | 站台建置 | 瀏覽器重複下載沒變過的 CSS、字體 |
| 建置期 | embedding 內容雜湊快取 | `search/build-index.mjs` | 重複呼叫 NVIDIA 算向量 |
| 建置期 | GitHub Actions cache | CI | npm install,以及上面那份快取檔案本身 |
| 執行期 | Cloudflare 邊緣快取 | `han-search` Worker | 重複下載索引檔 |
| 執行期 | R2 內容位址快取 | `han-ai-video` Worker | 重複付 Google TTS 的錢 |
| 執行期 | manifest 雜湊短路 | `han-ai-video` Worker | 重複叫 Claude 重寫腳本 |
| 執行期 | HTTP `Cache-Control` | `han-ai-video` 端出的音檔、圖片 | 瀏覽器、CDN 重複抓同一支檔 |

最有感的是 AI 影片那條。每一拍配音的檔名，直接拿內容算出來的雜湊命名:

```js
async function narrationHash(env, text) {
  return (await sha256hex(ttsVoice(env) + '\n' + (text || ''))).slice(0, 16);
}
```

聲音代號加旁白文字一起算雜湊，同一句台詞不管分鏡重排幾次，算出來的檔名都一樣，去 R2 找就有，不用再付一次配音的錢。整支影片的 manifest 也存著文章正文的雜湊，文章一字沒改，連「叫 Claude 重寫腳本」這一步都直接省掉。

## 省錢的同時，要注意一些陷阱

音檔重用那段，後來補了一個東西:每句配音真正被唸出來的時間點(`clauseSec`),是 Google TTS 回應裡的時間標記算出來的。重用舊音檔那次根本沒呼叫 TTS,也就沒有新的時間標記——動畫只能退回用字數估時，跟實際配音對不太準。

後來改成重用音檔的同時，連同舊 manifest 裡那句話存過的 `clauseSec`,用同一個雜湊當 key 一起撿回來。省錢的快取跟時間資料的快取，其實要綁在一起搬，不然省了配音的錢，卻讓動畫跟聲音對不上。

## 還有一塊沒補

之前拿 [Remotion 丟到 GitHub Actions render](/bloger/posts/觀察實驗/remotion-render-cost/) 那次測過，每個 job 都要重下一次 131MB 的 Chromium headless shell,當時完全沒做快取。盤點完才想起來，這份清單裡還留著這一塊——知道該快取，就是還沒找時間補。
