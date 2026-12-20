---
title: 輕量型互動回應機 - Durable Object 做 wss，踩到的是休眠式 WebSocket
date: 2026-12-20
category: 輕量型互動回應機
tags: [cama, Cloudflare, Durable Object, WebSocket, 休眠, serverless]
wordCount: 1200
readingTime: 5
excerpt: cama 的伺服器從 Node 搬到 Cloudflare 的 Durable Object，板子的 WebSocket 連線卡在休眠，沒有計時器、記憶體會清空，連線卻照常能用。這篇記我改掉哪些做法、怎麼驗證，還有哪些沒驗到。
badge: Durable Object
cover: /bloger/images/_shared/cama-cover.webp
---

我在做一台放在打工店裡的小機器。客人在 LINE 群組下單，店裡的圓形螢幕板子跳出訊息，店員按 OK 或拒絕，系統再回 LINE；板子和伺服器之間，靠一條 WebSocket 連著。

原本的伺服器是 Node，跑在一台 VPS 上。我想搬到 Cloudflare，資料庫、訂單、板子連線都放進**一個 Durable Object**。它是 Cloudflare 的一種有名字的小程式，同一個名字永遠對到同一個實體，自帶一個 SQLite，所以同一張單不會被兩個請求同時改。

卡住的問題是「**Durable Object 會休眠**」。

板子連的是 `wss://`，不過 TLS 加密在 Cloudflare 的邊緣就解開了，Worker 和 Durable Object 收到的，只是一個 `Upgrade: websocket` 的普通請求，所以 Durable Object 這側只管接 WebSocket，不碰憑證。

## 休眠之後，連線還在

同一條連線，Durable Object 睡了又醒，板子不用重新認證。

<figure>
  <img src="/bloger/images/cama-durable-object-hibernation/cama-do-hibernation.svg" alt="休眠前後對照圖：板子的 wss 連線從頭到尾都開著；Durable Object 約十秒沒動靜後被收出記憶體，記憶體裡的變數與計時器清空，下一則訊息來時重新建立；連線的 attachment 與 SQLite 全程都在。">
  <figcaption>休眠前後：記憶體和計時器不見了，attachment 和資料庫還在。圖畫的是官方文件寫的行為，不是實測的時間軸。</figcaption>
</figure>

這裡的「休眠」，是連線掛在 Cloudflare 那邊，物件沒事做就先從記憶體收走，來了訊息再叫醒。板子的訊息和心跳都很少，我不想為了一條多半安靜的連線，讓物件一直醒著。

## Node 版的做法，搬不過去

Node 版用 `ws` 函式庫，我自己寫了三樣東西：

- 一個 `Set` 放「通過認證的連線」，在記憶體裡
- 連線後 `setTimeout` 5 秒，沒送 hello（認證訊息）就關掉
- `setInterval` 每 30 秒 ping 每條連線，沒回 pong 就斷

三樣都過不去。[官方文件](https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/)寫，約 10 秒沒有請求或事件，物件就可以休眠，休眠時記憶體會丟掉；只要有 `setTimeout` 或 `setInterval` 排在那裡，物件就不會休眠。不休眠不會壞，只是一直待在記憶體裡，依文件的說法這段時間要算執行時間。

所以我要做的不是把計時器搬過去，而是想辦法不用計時器。

## 三個改掉原本做法的決定

### 認證狀態放在連線身上

「這條連線通過認證了沒」不能放記憶體，改放連線的 attachment。最小的寫法是這樣：

```js
// 板子連上來
const { 0: client, 1: server } = new WebSocketPair();
this.ctx.acceptWebSocket(server);                    // 交給 runtime 管，連線掛在邊緣
server.serializeAttachment({ authed: false, at: Date.now() });
return new Response(null, { status: 101, webSocket: client });

// 通過 hello 之後
ws.serializeAttachment({ ...ws.deserializeAttachment(), authed: true });
```

`serializeAttachment` 是整份寫進去，改一個欄位要先讀出來合併再寫回；連線一斷，attachment 也跟著沒了，所以它只放跟這條連線同生同滅的東西，訂單和設定都在 SQLite。

### ping 改由板子送

Node 版是伺服器 ping 板子，搬過來之後改成**板子定時送 ping，伺服器不主動 ping**，只處理連線關閉。官方文件寫，WebSocket 協定層的 ping 由 runtime 自動回 pong，不會叫醒物件，也不會進 `webSocketMessage`。韌體要照這樣做；網頁版的板子是瀏覽器，我沒另外動。

### 過期的 reply token 順便清

LINE 給的回覆憑證 (reply token)，我設定 60 秒後清掉，超過就改走 push，push 要算額度。Node 版是用一個計時器定時掃，現在改成**收 webhook 的時候、板子送訊息的時候，順手清**。

代價是店裡很安靜時，最後一張單的 token 會留到下一次有動靜才清。它早就失效了，回覆前也會先檢查時效，所以不影響功能，只是資料庫裡多留一筆。

沒送 hello 的連線也一樣，有新連線或新訊息進來時，順便把超過 5 秒還沒認證的關掉。

## 怎麼驗證

`npm run check:worker -- --hibernate` 會在本機用 `wrangler dev` 起真的 `workerd` 和 Durable Object，配上假 LINE 和假板子，目前 30 項通過。

加了 `--hibernate` 之後，會先閒置 20 秒，再用同一條連線送 `sync`，不重新 hello，看還收不收得到資料。假 LINE 的送出匣只放記憶體，休眠後是空的，這就是它真的睡過的證據；資料庫裡的訂單還在，也是證據之一。

<figure>
  <img src="/bloger/images/cama-durable-object-hibernation/cama-do-verify-flow.steps.svg" alt="驗證流程動畫：假板子先送 hello 認證，閒置 20 秒後 Durable Object 休眠、記憶體裡的假 LINE 送出匣清空；板子用同一條連線送 sync，物件醒來後從 attachment 讀到已認證、從 SQLite 讀回訂單，送出匣仍是空的，證明真的睡過。">
  <figcaption>--hibernate 驗證的流程：連線沒斷，記憶體空了，訂單還讀得回來。可以點上面的步驟自己看。</figcaption>
</figure>

## 留著的限制

- **單一 Durable Object 扛全部請求。** 好處是不會有兩個請求同時改同一張單，壞處是它出問題就整個停。
- **時間點還原只驗過一種情況。** 官方文件寫，Durable Object 的 SQLite 可以還原到 30 天內任一時間點。我用一次性的 Worker 演練過：先寫 3 筆、取書籤，再寫 2 筆，還原到書籤並重啟，資料庫剩 3 筆。不過只驗了「取書籤後馬上還原」，沒驗回到好幾天前，本機也測不了。
