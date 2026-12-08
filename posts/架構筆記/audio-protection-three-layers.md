---
title: 背景音樂不讓人隨手存檔 — 簽名網址、串流、快取三層怎麼疊 
date: 2026-12-09
category: 架構筆記
tags: [Cloudflare Workers, MSE, Cache Storage, 簽名 URL, 前端]
wordCount: 1500
readingTime: 6
excerpt: 不讓人直接右鍵存檔背景音樂。
badge: MSE
---

我做的占卜網站有一段背景音樂，原本就是一個普通的 mp3，放在 `assets/audio/` 底下。打開 F12 的 Network 面板，對著它按右鍵就能存下來。

我想讓這件事難一點。

**但這不是 DRM。** 聲音終究要從喇叭出來，有心人隨時能側錄系統音訊，這道防線擋不住他們。我想擋的只是「順手就存走」，所以用了簽名網址加 MSE 來做。

後來疊了三層技術，真正有保護作用的只有第一層，後兩層都是在替它省資源。

<figure>
<img src="/bloger/images/audio-protection-three-layers/audio-protection-deployment.svg" alt="部署架構圖：瀏覽器、Cloudflare Pages、Cloudflare Worker、外部 LLM API 與 GitHub Actions，一條金色虛線從瀏覽器指向 Worker，標示只有快取沒命中才會走" />
<figcaption>金色虛線只有在瀏覽器快取沒命中時才會走，命中的話一次都不用敲 Worker。</figcaption>
</figure>

每次播放打到 Worker 的請求數，三個階段是這樣：

| 階段 | 每次播放的請求數 |
|---|---|
| 最早（音檔切成 8 段） | 9 次 |
| 改成單一串流 | 2 次 |
| 再加瀏覽器快取（同一個瀏覽器重播） | 0 次 |

在正式站清掉快取重新整理，剛好 2 次請求，token 58ms、音檔 59ms；快取命中時是 0 次，音樂照樣從 `blob:` 網址播出來。Dashboard 的 24 小時窗口是 587 次 Worker 執行，只用掉免費額度 10 萬次的 0.6%。

## 第一層：簽名網址 + MSE

Worker 會發一個 token，內容是 `<檔名>.<過期時間>` 再用 HMAC-SHA256 簽名，**10 分鐘有效**。拿到 token 才抓得到音檔，簽名比對用的是防 timing attack 的寫法。

前端也不是 `<audio src="….mp3">`。我改用 MediaSource Extensions（MSE）：平常 audio 標籤會自己去抓檔案，MSE 則是由 JS 自己抓資料、一塊塊餵給播放器。Network 面板最後看到的是 `blob:` 網址，沒有一個固定的 mp3 網址可以右鍵存。

<figure>
<img src="/bloger/images/audio-protection-three-layers/audio-protection-devtools-blob.png" alt="Chrome DevTools 的 Network 面板，篩選 Media 後只剩兩筆 blob:https://rune-ai.corewise.me/ 開頭的請求，右側 Headers 顯示 Request URL 是 blob 網址、狀態 206 Partial Content、Content-Type 為 audio/mpeg" />
<figcaption>實際打開 Network 面板、篩到 Media，看到的只有 `blob:` 開頭的網址，沒有一個能直接右鍵存檔的 mp3 連結。</figcaption>
</figure>

這裡有個很容易漏掉的前提。Workers 的靜態資源預設是直接放行的，請求根本不會進 Worker，驗證程式碼一行都不會跑。**`wrangler.toml` 的 `run_worker_first` 沒把 `/private-audio/*` 列進去，整個方案就等於沒做。**

受保護的音檔，是另外用腳本複製一份放進 Worker 的 `public/private-audio/`，只有這份要過驗證。原本那份 mp3 繼續公開，給不支援 MSE 的瀏覽器當退路，兩邊互不衝突。

要 token 和抓音檔這兩個端點，我也單獨掛了一個限流器，每個 IP 每分鐘 30 次。

這層只有在前端設定了 Worker 網址時才會啟用。本機開發沒設的話，就直接走原本的 mp3，不影響平常開發。

另外，mp3 不用自己對齊 frame 邊界切。Chrome 對 `audio/mpeg` 的 MSE 實作，會把多次 append 當成一條連續的位元流。

保護層壞掉不能讓音樂消失，所以前端留了兩層退路：MSE 失敗退回原始 mp3，再失敗退回合成底噪。頂多是少了保護。

## 第二層：一個請求就好

最早我把音檔切成 8 段，一次播放等於 1 次 token 加 8 次片段。

Workers 免費方案有兩個上限：**每天 10 萬次請求，每個請求 10ms CPU 時間。** 以當時的流量其實撐得住，但請求數跟保護力一點關係都沒有，純粹是做法造成的浪費。

改成單一 fetch，用 `response.body.getReader()` 邊讀邊 `appendBuffer`，不用等整個檔案下完才開始播。Worker 那端也只是把 body 直接轉出去，不先讀進記憶體。

這樣一次播放只要 2 次請求：1 次 token，1 次音檔。

## 第三層：快取，不是拉長 TTL

省 token 請求，我第一個想到的是把效期拉長到一天甚至七天。

但這條路不行。

**被複製走的簽名網址，在整段效期內都會變成任何人都能重複下載的公開連結**，而這正是簽名網址原本要擋的事。
拉長 TTL 等於把保護拆掉，拿保護力去換流量，不划算。

後來改用瀏覽器內建的 Cache Storage（用 `window.caches` 就能呼叫，不用另外註冊 Service Worker）。

做法很直接：**第一次播放，音檔抓下來之後，順手在訪客自己的瀏覽器裡存一份。下次再播，先看這裡有沒有，有就直接用，不用再跟 Worker 要 token，也不用重抓。**

存的時候要有個名字，之後才找得到。我取的名字是 `<Worker 網址>/private-audio/<檔名>`，**刻意不放 token**。token 每次都會換，名字裡要是有它，每次都變成新名字，永遠找不到上次存的那份。

存檔是在播放的同時、背景做的，不會拖慢第一次播放。存失敗、或瀏覽器不支援，就當作沒存過，照原本的流程去抓，不影響播放。

<figure>
<img src="/bloger/images/audio-protection-three-layers/audio-protection-playback.svg" alt="播放流程圖：先看瀏覽器裡有沒有存過這首音樂，有就直接讀本機，沒有就跟 Worker 要 token 再抓整個檔案並順手存一份，之後一小塊一小塊餵給播放器，等使用者按播放才開始播" />
<figcaption>快取命中和沒命中，最後都是一小塊一小塊餵給播放器，差別只在資料從哪來。</figcaption>
</figure>

這一層沒有放寬任何驗證，只是讓同一個已經通過授權的人，不用重複付同一筆驗證成本。快取存在他自己的瀏覽器裡，變不成能分享的連結。

不過它在 DevTools 的 Application 面板還是看得到，這跟第一層一樣，擋不住認真要拿的人。


## 結論

三層裡真正擋人的只有第一層，後兩層是讓這層擋人的機制，不要變成每次播放都在花額度。

省流量有兩條路可以走。一條是改做法，像是把 8 段合成單一串流；一條是把已經驗過的結果留在使用者那邊，像是存進他自己的瀏覽器。**不能走的是放寬驗證本身**，拉長 token 效期看起來最省事，但代價是整套保護等於白做。

它擋不住認真要拿的人，DevTools 的 Application 面板、側錄系統音訊都辦得到。我要的只是讓「順手右鍵存檔」做不到，這個目標現在達成了。
