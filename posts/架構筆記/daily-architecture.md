---
title: 我的日記系統：兩個 Worker，加兩個 GitHub repo
date: 2026-12-15
category: 架構筆記
tags: [Cloudflare Worker, GitHub, 日記, Cloudflare Access]
wordCount: 1200
readingTime: 5
excerpt: 部落格放長文，隨手記的短句和照片另外做了一區叫 Daily。後台一個 Worker、公開讀取一個 Worker，資料全放在 GitHub 的兩個 repo，沒有資料庫，也沒有 VPS。
badge: 日記架構
---

部落格放的是比較長的技術文章，平常隨手記的短句、拍的照片不太適合放進去，所以我另外做了一區，叫 Daily。

我要的不多：手機上就能發，只有我自己能發，訪客只看得到我想給他看的，而且不想為了它再養一台主機。

做完以後，訪客看到的是這樣：

<figure>
  <img src="/bloger/images/daily-architecture/visitor-frontend.webp" alt="Daily 的訪客前台。上方有日記、照片、月曆三個分頁，下面依日期列出日記，每則有發文時間、文字和照片，有照片的那一天右側有相簿按鈕。">
  <figcaption>訪客前台：日記、照片、月曆三個分頁，有照片的日子可以點進當日相簿。</figcaption>
</figure>

這個畫面背後，前台拿到的資料長這樣：

```json
{
  "id": "2026-12-10-c3d4",
  "text": "冬夜散步，河邊的風很冷。",
  "images": ["2026-12-10-c3d4/<hash>.jpg"],
  "createdAt": 1796907900000,
  "publishedAt": 1796909400000
}
```

公開版本只留這五個欄位。後台裡的 `status`、`updatedAt`、私有圖路徑這些都不會被複製過來，所以草稿和僅自己的貼文，訪客不管怎麼打這個網址都看不到。

## 兩個 Worker

<figure>
  <img src="/bloger/images/daily-architecture/architecture.svg" alt="Daily 的架構圖：我從手機發文，經 han-daily Worker 全部存進私有 repo；按發布時只留五個欄位，背景複製到公開 repo；訪客的前台頁向 han-daily-pub Worker 要資料，它再去讀公開 repo 的檔案；規劃中的 Cron Triggers 會定時呼叫 han-daily Worker；影片只以連結存在，點連結卡才離站。">
  <figcaption>綠色那一段是公開才會發生的事：不管我存了什麼，傳到公開 repo 的只有五個欄位。</figcaption>
</figure>

後台是一個 Cloudflare Worker（`han-daily`），整個網址放在 Cloudflare Access 後面，只有我的 email 進得去，Worker 收到請求還會再驗一次 Access 的 JWT。GitHub token 存在 Cloudflare 的 Secrets Store，瀏覽器從頭到尾看不到。

Access 的設定在 Worker 自己的頁面上就有一個分頁。政策是這個 Worker 的所有流量，正式環境和預覽網址都一樣，每個 URL 都要先登入，允許的只有我的 Cloudflare 帳號和我的 email。

沒登入的人打開後台網址，看到的不是我的發文頁，而是 Cloudflare Access 的登入頁。可以用 Cloudflare 帳號登入，或輸入 email 收一組登入碼。

<div>
<figure>
  <img src="/bloger/images/daily-architecture/access-policy.webp" alt="Cloudflare 後台 han-daily Worker 的 Access 政策。套用在所有 Traffic，每個 URL 都需登入，允許 Cloudflare 帳戶成員和一個指定的 email。">
  <figcaption>Worker 的 Access 政策：所有流量都要登入，只有兩種身分被允許（email 已遮掉）。</figcaption>
</figure>
<figure>
  <img src="/bloger/images/daily-architecture/access-login.webp" alt="Cloudflare Access 的登入頁，標題是登入 han-daily。可以用 Cloudflare 帳戶成員登入，或輸入 email 後按傳送登入碼。">
  <figcaption>進發文頁之前先看到的登入頁，過了這關才會碰到 Worker。</figcaption>
</figure>
</div>

資料放兩個地方。草稿、僅自己、已下架這些只有我看得到的，寫進一個私有 repo 的專用分支；已公開的才複製一份到公開 repo `han-content` 的 `daily/` 資料夾。這個分支存的是資料，不會合併回主線。

訪客不會經過 Access，所以公開讀取另外切成第二個 Worker（`han-daily-pub`），它只讀 `han-content` 公開的檔案，再加上快取轉出去。

會拆成兩個，是因為 workers.dev 的網域沒辦法只對單一路徑開 Access 的例外。與其在後台上打洞，不如讓後台維持整個鎖住。

## 取捨

**不用資料庫，也沒用 R2，資料就是 git 裡的 JSON。** 好處是 git 本身就是備份。代價是刪除只會移掉最新版本，歷史還在，所以我把「公開過的日記」當成收不回來的東西，敏感的內容不會放進去。

**不做影片上傳。** 想放影片就把網址貼進內文，前台會把網址抽出來變成一張連結卡，點了去原平台。YouTube 的卡片會多一張縮圖，是從 YouTube 那邊載的。

**一則日記的狀態只有四種，草稿、僅自己、已公開、已下架。** 已公開和已下架不能靠存檔直接改出來，只能走「公開」和「下架」這兩個動作；公開過的日記也不能退回草稿，只能下架。這幾條都寫在 Worker 裡，前端想繞也繞不過。

## 細節處理

按下「發布」之後，Worker 先把私有紀錄標成已公開、立刻回應，圖片和 `posts.json` 在背景複製到公開 repo。背景失敗的話，會把私有紀錄還原，不會留下一個假的「已公開」。

圖片也是放在 GitHub，沒有另外的圖床。照片上傳之前，前端會先縮小、重畫成 JPEG，順便把 EXIF 裡的定位資訊去掉。Worker 只收 JPEG，檔頭不對就拒絕。收下來的圖放在私有 repo，檔名是時間戳加亂數，沒有去重；後台要看這些圖，是由 Worker 代為去讀，沒有公開網址。

按「發布」的時候，才把這則用到的圖複製到 `han-content` 的 `daily/images/<id>/` 底下，檔名換成內容雜湊。`posts.json` 裡只記 `<id>/<檔名>` 這樣的 key，前台再自己組成 `/pub/img/<key>` 去要。之後換網域或換 CDN，只要改前台的一個設定，資料不用動。

公開的圖片檔名跟內容綁在一起，`/pub/img` 才敢設一年的快取。

下架、刪除，或是編輯時把某張圖拿掉，Worker 會一併把公開 repo 裡那張圖刪掉。git 歷史還是留著，這點跟文字一樣。

公開讀取靠的是 GitHub 的 raw 檔，有 CDN 延遲，新公開的一則可能要等幾分鐘才出現。`posts.json` 單檔也有 GitHub API 1MB 的讀取上限，快到的時候 Worker 會明確報錯，真的吃緊再改成按月拆檔。

