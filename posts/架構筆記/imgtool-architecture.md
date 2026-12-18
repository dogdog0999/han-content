---
title: imgtool 裡面裝了什麼：幾個 CPU 跑得動的小零件，各吃多少資源
date: 2026-12-18
category: 架構筆記
tags: [AI, OCR, imgtool, CPU, 插件架構]
wordCount: 500
readingTime: 2
excerpt: imgtool 是我給本地 AI 讀圖用的指令列工具。每個零件都只能挑 CPU 跑得動的，這篇記下選了哪些、實測各吃多少記憶體，以及怎麼拆成可以抽換的插件。
badge: 間接讀圖
---

我的電腦是 32GB 記憶體、AMD Radeon 890M，沒有 CUDA。所以 imgtool 的每個零件，都只能挑 CPU 上跑得動的。為什麼要做這個工具，寫在 [我的本地模型看不到圖，所以我給它一組讀圖的工具](/bloger/posts/架構筆記/imgtool-read-image-without-vlm/)。

| 做什麼 | 用什麼 | 檔案大小 |
|---|---|---|
| 讀文字 | RapidOCR（PaddleOCR 的 ONNX 版） | 約 15MB |
| 找物件 | RT-DETR-l，加 `--fast` 改用 YOLOv8s | 63MB / 21MB |
| 去背 | rembg (U2-Netp) | 4.5MB |
| 分色塊 | KMeans 加 scipy | 沒有模型 |
| 找圓形 | OpenCV HoughCircles | 沒有模型 |

色塊和圓形是純演算法，所以全部加起來才約 100MB。OCR 偶爾會吐出簡體字，我用 OpenCC 轉成繁體。

同一張圖，每個指令各跑兩次，量記憶體的峰值（連子行程一起算）：

<figure>
  <img src="/bloger/images/imgtool-architecture/resource-usage.svg" alt="橫條圖：workflow read 約 871MB、detect 約 687MB、region foreground 約 486MB、ocr 約 246MB、colors 約 164MB、region mosaic 約 156MB，右側標示各自耗時。">
  <figcaption>記憶體峰值與耗時，每次都是重新啟動。</figcaption>
</figure>

`detect` 是單一零件裡最重的，約 690MB。`workflow read` 會依序跑 OCR、偵測、顏色，所以最慢，約 9 秒。每次都是重新啟動，所以載入要重做一次。

這跟我先前文件裡寫的數字對不上，以這份實測為準。

每個零件是 `plugins/` 底下的一支檔案：

```
plugins/
├── ocr.py
├── detect.py
├── colors.py
├── region.py
├── shapes.py
├── diff.py
└── workflow.py
```

檔案裡只要有 `NAME`、`DESCRIPTION` 和 `run(image_path, config)`，啟動時就會被自動掃進去註冊。路徑檢查、格式白名單、50MB 上限、bbox 檢查，還有回傳外面那層 meta（plugin、版本、時間、狀態），都在註冊那一層統一處理，插件裡只寫分析邏輯。

偵測用哪一個，寫在 `config.json`：

```json
"detect": { "model": "rtdetr-l.pt", "confidence_threshold": 0.3 }
```

`detect.py` 裡只有 `_load_model()` 知道怎麼載入。想換成別的偵測器，只改這個函式，對外的用法和格式都不用動。載入過的會先快取，最多留兩個。

後來加了 `--raw`。我發現 pi 讀圖時，常常自己再寫一小段 `python -c`，去解析 imgtool 吐出來的 JSON，因為 JSON 外面包了一層 meta，要先剝掉才讀得到內容。

`--raw` 直接輸出核心資料，OCR 另外有 `--text-only`，只留文字。現在讀圖都是一行指令一個結果。

零件只負責給線索，線索怎麼拼成答案是另一回事，見 [給碎片，不給答案：我怎麼教 pi 用色塊間接推理](/bloger/posts/架構筆記/imgtool-indirect-reasoning/)。
