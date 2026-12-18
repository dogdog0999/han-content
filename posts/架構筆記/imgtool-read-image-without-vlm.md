---
title: 我的本地模型看不到圖，所以我給它一組讀圖的工具
date: 2026-12-18
category: 架構筆記
tags: [AI, OCR, 本地模型, imgtool]
wordCount: 700
readingTime: 3
excerpt: 我在電腦上跑的本地模型沒有視覺能力，丟圖給它只會被告知不支援。我沒有換成 VLM，而是把 OCR、物件偵測和色塊分析包成一個指令列工具，讓它自己從線索推。
badge: 間接讀圖
---

我在自己的電腦上跑一個本地模型，用 pi 當介面。有天想讓它看一張圖，順口問它：「你能讀圖嗎？」

它說可以。

我丟了一個圖片路徑給它，它回我這行：

```
Current model does not support images. The image will be omitted from this request.
```

我再追問，它才改口，說它能打開圖片檔，但看不懂裡面的內容。

它沒有視覺能力。最直接的辦法是換成 VLM（看得懂圖的模型），可是我的電腦是 32GB 記憶體、AMD 內顯、沒有 CUDA，跑不跑得動我還沒評估完。

沒有視覺，那就不讓它看圖，把圖拆成它讀得懂的文字。

文字用 OCR 讀，東西的位置用物件偵測抓，顏色再分成一塊一塊來看，這幾樣在 CPU 上都跑得動。我把它們包成一個叫 imgtool 的指令列工具，pi 要看圖就呼叫它，拿到一堆線索再自己拼。

這是 CAMA CAFE 的聖誕促銷圖：

<figure>
  <img src="/bloger/images/imgtool-read-image-without-vlm/xmas-original.webp" alt="CAMA CAFE 聖誕限定冰球系列促銷圖，紅色綢緞背景上有兩杯飲料，杯口各有一球粉紅色冰淇淋，下方有兩顆草莓。">
  <figcaption>測試用的圖：CAMA CAFE 的聖誕限定促銷海報。</figcaption>
</figure>

對它跑一行指令：

```
python imgtool.py workflow Xmas.jpg --type read
```

輸出（我只留了一部分）：

```
TEXT (15 items):
  CAMA CAFE
  聖誕限定
  冰球系列
  草莓冰球美式
  草莓冰球抹茶歐蕾
  $120
  $105
  ...

OBJECTS (3 detected):
  cup (0.95) color=#b27a3c @(497,634)-(976,1359)
  cup (0.96) color=#943b2e @(135,509)-(550,1126)
  cup (0.32) color=#a96930 @(493,990)-(750,1363)
```

pi 拿到這些，就知道這是聖誕限定的冰球系列、有兩杯飲料、兩個價格。第三個 `cup (0.32)` 是誤判，那是右邊那杯的下半截。字也會讀錯，像「此系列」被讀成「此係列」。

再看一個要對位置的。這是一張咖啡豆價目表：

<figure>
  <img src="/bloger/images/imgtool-read-image-without-vlm/menu-beans.webp" alt="CAMA CAFE 咖啡豆價目表，左右兩欄列出各款咖啡豆名稱與半磅價格。">
  <figcaption>咖啡豆價目表，品名在左、價格在右。</figcaption>
</figure>

問題是「莓果女伶半磅多少」。OCR 會回傳每個字的位置：

```
莓果女伶  (126,386)-(226,414)
750       (458,391)-(498,414)
```

兩個框的 y 座標幾乎一樣，表示它們在同一列，所以答案是 750。對照原圖，答案沒有錯。

這題沒有哪一步需要看懂圖，座標對得起來就夠了。

檔案加起來約 100MB，沒有用到 GPU。同一張圖各跑兩次量下來，單一指令大約 2 到 6 秒，整張圖的 `workflow read` 約 9 秒，記憶體最多用到 870MB 左右。每次都是重新啟動程序、重新載入模型，所以不快，但不需要顯示卡。

代價是它不理解語意。偵測只認得 80 種常見物件，「冰球」沒有對應的類別。光是數杯子裡有幾顆冰球，我試了三次才答對。

這個工具裡面用了哪些零件、各吃多少資源，寫在 [imgtool 裡面裝了什麼：幾個 CPU 跑得動的小零件，各吃多少資源](/bloger/posts/架構筆記/imgtool-architecture/)。怎麼教 pi 把線索拼成答案，寫在 [給碎片，不給答案：我怎麼教 pi 用色塊間接推理](/bloger/posts/架構筆記/imgtool-indirect-reasoning/)，推理出錯的兩個例子在 [橡皮擦是淺藍色，麥克筆數不對：兩次推理出錯的過程](/bloger/posts/架構筆記/imgtool-reasoning-cases/)。
