---
title: 把開場動畫寫成一張時間表
date: 2026-12-08
category: 盧恩符石
tags: [GSAP, Timeline, 動畫, 時間軸, 分鏡, side project]
wordCount: 500
readingTime: 2
excerpt: 占卜網站的開場動畫約 26 秒，我把它寫成一份「第幾毫秒、誰切到什麼狀態」的資料，文件也從同一份資料產生。
badge: 時間軸
cover: /bloger/images/_shared/rune-cover.webp
---

占卜網站的開場動畫大約 26 秒，銀河、奇點、星光隧道、旁白、音樂輪流上場。如果時間點寫成一串 `setTimeout`，要回答「第 12 秒畫面上有什麼」，只能把每個元件翻一遍。

所以我把它寫成一份資料：舞台上有 8 個物件，每個物件有幾個取了名字的狀態，再用一張表列出「到第幾毫秒，誰切到哪個狀態」。

```js
{ at: T.tunnelStart, label: '第四幕：隧道展開、奇點穿透',
  set: { galaxy: 'off', tunnel: 'on', singularity: 'piercing' } },
```

這跟 GSAP Timeline、剪輯軟體的分鏡時間軸是同一個想法：**時間是一份可以閱讀的資料，不是藏在各處的數字。**

GSAP 的寫法大概是這樣，最後一個參數就是這個動作在時間軸上的第幾秒（下面只是示意，不是這個專案的程式碼）：

```js
const tl = gsap.timeline();
tl.to('.galaxy',      { opacity: 0, duration: 1.3 }, 9.7)
  .to('.tunnel',      { opacity: 1 },               12.8)
  .to('.singularity', { opacity: 0, duration: 3.2 }, 12.8);
```

<figure>
  <img src="/bloger/images/timeline-as-data/intro-timeline-gantt.svg" alt="開場動畫 26.3 秒的甘特圖：每個舞台物件一列，每段色帶是一個狀態，金色虛線標出五幕的起點">
  <figcaption>整段開場攤開來的樣子，資料全部取自 STEPS。每段色帶是一個狀態，會維持到下一次切換，所以奇點的「穿透」到 16 秒才結束。</figcaption>
</figure>

差別在它排的是「動畫」，我這份排的是「狀態」，至於怎麼呈現，交給另一支檔案處理。

按下「跳過」也只是另一組目標狀態，各物件直接切過去，不用另外寫一套流程。選石和結果頁的進場分鏡，用的是同一種寫法。

<figure>
  <img src="/bloger/images/timeline-as-data/stones-timeline-gantt.svg" alt="選石階段的甘特圖：石頭舞台從 0 秒開始逐顆淡入並持續落石，提示文字、計數與槽位從 0.8 秒淡入後常駐">
  <figcaption>選石是使用者互動，沒有固定長度，所以兩列色帶都帶著箭頭，一直持續到選滿三顆。</figcaption>
</figure>

<figure>
  <img src="/bloger/images/timeline-as-data/reveal-timeline-gantt.svg" alt="選滿三顆到結果頁揭曉的甘特圖：0.7 秒整體槽位感應，1.7 秒系統石頭亮起，4.2 秒黑幕蓋住，5.2 秒切到結果頁，四張符石卡與解讀區塊依序上浮，6.7 秒完全顯示">
  <figcaption>選滿第 3 顆之後的 6.7 秒：先感應、停留，再用黑幕轉場，結果頁的四張卡和解讀依序上浮。</figcaption>
</figure>

實際的毫秒數另外放在 config 處理，要調節奏只改那一個地方。另外有一支小腳本，讀同一份資料產生對照文件，所以文件和程式碼出自同一個來源，不會各說各話。

想討論「旁白是不是太晚出現」的時候，指著表上那一列就夠了。
