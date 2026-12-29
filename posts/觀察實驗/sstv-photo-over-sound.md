---
title: 用聲音把狗狗照片傳給舊手機
date: 2026-12-30T01:16:00
category: 觀察實驗
tags: [SSTV, 聲音傳圖, Python, Android, 舊手機, side project]
wordCount: 700
readingTime: 3
excerpt: 翻出一支舊手機找玩法，最後讓電腦把照片變成聲音播給它聽。收到的狗狗帶著水波紋，但真的是隔空傳過去的。
badge: SSTV
---

手邊有支舊的 Huawei P30 接在電腦上，我想找點事給它做。刷機這條路走不通，拿來當小伺服器、用閃動的圖傳檔也都想過，最後挑了聽起來最怪的一個：用聲音傳照片。

這個玩法叫 [SSTV](https://en.wikipedia.org/wiki/Slow-scan_television)（慢掃描電視），業餘無線電和太空站傳照片用的就是它：把一張圖變成一段聲音，另一頭聽完再畫回來。

<figure>
  <img src="/bloger/images/sstv-photo-over-sound/original-vs-received.webp" alt="左邊是邊境牧羊犬坐在稻田前的原圖，右邊是手機從聲音還原的版本，滿是水波紋但看得出狗和稻田" width="816" height="300">
  <figcaption>左邊是原圖，右邊是手機聽完畫出來的。水波紋很多，但耳朵、舌頭、後面的稻田都在。</figcaption>
</figure>

照片沒有走網路，也沒有走傳輸線，是手機用麥克風聽來的。

## 照片怎麼變成聲音

電腦端是一支 Python 小程式，把照片縮到 320 x 240，再照 Robot36 這個模式一行一行「唱」出來。

<figure>
  <img src="/bloger/images/sstv-photo-over-sound/photo-to-sound.steps.svg" alt="步驟動畫：開頭的嗶嗶聲代表模式，接著每一行先用音高唱亮度、再唱顏色，240 行唱完手機把照片拼回來" width="420" height="460">
  <figcaption>可以點步驟看。下面那條線是照片裡鼻子附近那一行，實際唱出來的音高。</figcaption>
</figure>

用音高代表亮度，是因為音量會跟著距離忽大忽小，音高不會。

播給手機之前，我先用另一支解碼腳本把聲音檔直接解回圖片，跟原圖幾乎一樣。之後收不好，就不用回頭懷疑聲音檔做錯了。

下面就是實際播給手機的那 37 秒。聽起來很像以前的撥接數據機，音量記得先調小。

<figure>
  <video controls preload="none" playsinline width="640" height="240" poster="/bloger/images/sstv-photo-over-sound/dog-sound-poster.png" src="/bloger/images/sstv-photo-over-sound/dog.wav"></video>
  <figcaption>按播放聽聽看。封面是前兩秒的頻譜：先是報模式的嗶嗶聲，接著一行一行重複。</figcaption>
</figure>

## 收的那一端

手機裝的是 Ahmet Inan 做的 [Robot36 - SSTV Image Decoder](https://play.google.com/store/apps/details?id=xdsopl.robot36)，打開讓它用麥克風聽就好，不過我試了好幾次才收成功。

第一次拿測試圖播，聲音從螢幕喇叭出去，手機停在 Raw Mode（還沒認出是哪種模式），滿畫面彩色雜訊。喇叭播這個聲音又實在難聽，我改成把耳塞貼在手機的麥克風上，耳塞不要戴在耳朵上。

換狗狗上場，幾乎整片黑白雜訊。一查才發現耳機音量只有 6。

<figure>
  <img src="/bloger/images/sstv-photo-over-sound/noise-then-ears.webp" alt="左邊畫面幾乎全是黑白雜訊；右邊調大音量後，灰階和彩色區塊裡出現狗的耳朵和臉" width="736" height="647">
  <figcaption>左：音量 6。右：調大之後，看得到耳朵和臉了。</figcaption>
</figure>

訊號收到了，卻拼不成一張圖。最後在右上角選單選 **Lock Mode → Robot → Robot 36 Color**，直接告訴它用哪個模式，再播一次就成功了，App 還自動存了一張圖。

自動模式為什麼認不出來，我沒有驗證，推測是開頭那幾聲沒收清楚。

鎖定模式後又播了一次，把畫面錄下來：

<figure>
  <video controls muted preload="none" playsinline width="360" height="712" poster="/bloger/images/sstv-photo-over-sound/dog-receive-poster.jpg" src="/bloger/images/sstv-photo-over-sound/dog-receive.mp4"></video>
  <figcaption>這支手機沒有內建的錄影指令，是播放時從電腦一直截圖再接起來的，所以沒有聲音，像定格動畫。</figcaption>
</figure>

傳一張小照片要 37 秒，拿來傳檔一點都不划算。不過看著狗狗從雜訊裡一行一行長出來，還是很有趣。
