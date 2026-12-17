---
title: 盧恩符石網站的快取、載入與成本：哪些放 30 天、哪些放 1 年、哪些乾脆不載
date: 2026-12-17
category: 盧恩符石
tags: [快取, Cache-Control, 圖片壓縮, Core Web Vitals, Cloudflare Pages, Cloudflare Workers, 盧恩符石, side project]
wordCount: 1700
readingTime: 6
excerpt: 縮圖、CSS 內嵌、第三方腳本同源、各種檔案的 Cache-Control、Worker 與瀏覽器端的快取，以及這些在成本上換到什麼。也記了試過但沒做的幾件事。
badge: CACHE
cover: /bloger/images/_shared/rune-cover.webp
---

盧恩符石占卜網站（[rune-ai.corewise.me](https://rune-ai.corewise.me/)）是靜態頁放在 Cloudflare Pages，再加一個 Cloudflare Worker，負責 AI 解讀、管理後台和背景音樂。我沒有自己的伺服器，也沒有按流量計費的帳單。

所以這裡的「成本」，指的是訪客要等多久、要載多少，以及 Worker 的免費額度會不會被吃掉。

我做了不少快取，每一層的規則都不一樣。

| 項目 | 改前 | 改後 |
| --- | --- | --- |
| 首頁的符石圖 | 約 1.9MB | 約 0.2MB |
| 部署出去的檔案 | 285 個、31MB | 235 個、14MB |
| 首頁請求數 / FCP | 34 個 / 1788ms | 12 個 / 1296ms |
| `/app` 請求數 / FCP | 79 個 / 1552ms | 57 個 / 約 970ms |
| 每次播放音樂打到 Worker | 9 次 | 2 次，同一個瀏覽器重播是 0 次 |

頁面載入的數字是手機尺寸、Slow 4G、CPU 降速 4 倍、關掉快取、每頁跑 3 次取中位數，數字會抖，只能拿來前後比較。

## 圖片：46px 的位置不要載 1024px 的圖

首頁有 25 顆符石的小圖，每顆只顯示 46px，載的卻是 1024×1024 的 WebP，平均 77KB，加起來約 1.9MB，佔首頁傳輸量的 98%。解碼後大約吃掉 100MB 記憶體。

我另外做了一組 256px、品質 82 的縮圖，每張約 8KB，25 張合計約 214KB。符石目錄、單頁和 App 裡的圖鑑也都改用縮圖，只有占卜翻牌那一下還用原圖。

縮圖是衍生資料，由腳本產生，原圖只改 `front/` 那一份。`manifest.json` 記著每張縮圖來源原圖的 sha256，換了原圖卻沒重跑腳本，測試會紅燈。

hero 那張 1024px 的石頭圖顯示只有 340px，做 512px 的衍生圖大約能省 20KB。我沒做，因為會多一份衍生資料要維護，換到的差不多只有 100ms。

## 載入

CSS 原本是 `main.css` 用 22 個 `@import` 串起來，瀏覽器要先下載 `main.css`，才知道還要再下載 22 支，每一支都擋住第一次繪製。我讓 build 在輸出時把它們遞迴內嵌成一支，原始碼還是模組化的。

three.js 以前從 cdnjs 載入。我改成同源，原因是 CDN 掛掉或被牆時，`/app` 的開場隧道會壞，同源也少一次第三方的 DNS 和 TLS。但同源之後如果還放在首屏的 `defer`，它應該是和 CSS、首屏腳本搶同一條頻寬，`/app` 的首個文字繪製從約 1.5 秒變成 2.7 秒。所以它改成頁面載完、閒置時才載入；隧道在點「開始」後 12.8 秒才出現，載入的時間來得及。

開場原本有一支影片，我先壓成 720p，從 3.1MB 變 1MB；後來開場改版，舊影片和 2MB 的背景圖整個不再載入，慢 4G 下首頁載入從 20 秒變成 5 秒。這是我量到變化最大的一項。

## 快取：每種檔案給多久

| 路徑 | Cache-Control | 換版的方式 |
| --- | --- | --- |
| HTML | `no-cache, must-revalidate` | 每次問有沒有新版 |
| `/js/*`、`/css/*` | 1 年 | HTML 裡的 `?v=` 帶內容雜湊 |
| 影片 | 1 年，`immutable` | 換檔名 |
| 圖片、音效、卡背、字型 | 30 天 | 最慢 30 天傳到所有人，要立刻換就換檔名 |

HTML 不快取，是因為 JS 和 CSS 靠它裡面的 `?v=` 換版。雜湊是 build 時算的，取檔案內容 SHA-1 的前 8 碼：

```
$ curl -sI https://rune-ai.corewise.me/css/main.css      （節錄）
Cache-Control: public, max-age=31536000
cf-cache-status: HIT

$ curl -sI https://rune-ai.corewise.me/assets/images/rune-stones/thumb/rune-01-fehu.webp
Content-Length: 8832
Cache-Control: public, max-age=2592000
cf-cache-status: HIT
```

同一個首頁開兩次的請求清單：

<figure>
<img src="/bloger/images/rune-cache-cost/rune-cache-network.png" alt="兩欄請求清單：左邊是第一次進首頁，36 個請求、實際傳輸 328.4KB；右邊是同一個瀏覽器再開一次，CSS、JS、符石圖都標示快取、時間 0ms，只剩 HTML 與一個回報請求，共 6.8KB" />
<figcaption>第一次進來傳 328KB，再開一次只剩 HTML 和一個回報請求，約 6.8KB。這是桌機視窗，25 顆縮圖都在畫面內所以全載；上面表格的 12 個請求是手機尺寸，縮圖是 lazy loading，只載看得到的。這張不是 DevTools 截圖，是用瀏覽器的 Performance API 把請求列出來。</figcaption>
</figure>

圖片原本是「1 年加 `immutable`」，後來改成 30 天。檔名沒有雜湊，原地換一張圖的話，回訪的人最久一年都看不到新圖，也沒辦法強制更新。改成 30 天，回訪者在這段時間裡仍然不用重新下載，換圖最慢約一個月傳到所有人。`immutable` 我只留給檔名會跟著變的影片。

這套換版機制我補過兩處漏洞：`main.css` 內嵌之前，被 `@import` 進來的模組 CSS 沒有雜湊；另外惰性載入的 AI 腳本也沒有。兩處都補上內容雜湊，不然改了檔案，線上還是吃 1 年的舊快取。

## Worker 和瀏覽器端

Worker 的回應預設是 `no-store`，管理頁也一樣。放寬的只有兩處。

`/api/config`（AI 開關和等待上限）給 `max-age=60`，過期後再多給 120 秒的 `stale-while-revalidate`，所以在 `/admin` 改了設定，各頁最晚約 3 分鐘才會跟著變。受保護的音檔給 `private, max-age=300`，它綁著 token，我不想讓 CDN 拿去共用給別人。

背景音樂另外放進瀏覽器的 Cache Storage，同一個瀏覽器重播時不會打到 Worker。這部分在[另一篇](/bloger/posts/盧恩符石/audio-protection-three-layers/)有寫。

占卜歷史只存在使用者自己的 localStorage，上限 5 筆、30 天，每 24 小時清一次，伺服器沒有副本。

## 成本

靜態檔放在 Pages，流量不另外計費，所以前面那些壓縮，省的主要是訪客的時間和流量。

Worker 的免費額度是每天 10 萬次。我做音樂那一層時看過一次 24 小時的數字，587 次，約 0.6%。把音樂從 9 次降到 2 次、再降到 0 次，因為請求次數多了會吃掉這個額度。

線上的 AI 是自架的模型，沒有每次呼叫的費用。這時要擔心的是被機器人吃滿算力，真人占卜反而失敗，所以我在前面放了好幾層限流：Worker 每個 IP 每 60 秒 5 次，Cloudflare 邊緣對 `/api/*` 每個 IP 10 秒 20 次，超過封鎖 10 秒。每天的免費解讀次數是記在使用者瀏覽器裡的，沒有後端驗證，這點我接受。

## 試過但沒做的

背景音樂改成第一次互動才預載，可以讓只開頁面不動的訪客少兩次 Worker 請求，但「點開始到聽到音樂」，對停留約 9 秒才點的人，從 0.36 秒變成 7.1 秒。我判斷多數人的第一次互動就是按「開始」，所以維持現狀。

音樂檔從 256kbps 降到 128kbps，961KB 可以降到約 480KB，但會影響音質，所以不做。

three.js 的 `defer` 改 `async`、首頁銀河背景延後啟動，A/B 各跑 3 次，LCP 的差異都在雜訊裡。

這幾項連同量測條件都寫進了專案文件，之後有人想再試，可以先看那份記錄。

快取標頭、縮圖、CSS 內嵌、第三方腳本和部署排除清單，各有一支測試掛在 `npm test` 上，改壞了會在部署前被測試擋下。
