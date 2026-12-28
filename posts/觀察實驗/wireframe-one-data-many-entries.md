---
title: 重畫 wireframe：資料只有一份，老闆和店員從不同地方進去
date: 2026-12-29T01:30:00
category: 觀察實驗
tags: [wireframe, UX, UI 設計, 資料治理]
wordCount: 800
readingTime: 3
excerpt: 把一套小吃店營運系統的畫面重畫成可以點的示意圖。同一筆請假、同一筆加薪，老闆和店員各自從順手的地方進去，改到的是同一份。
badge: WF
---

我手上這個用生成式 AI 開發的餐飲營運系統，就是[前陣子整理元件](/bloger/posts/觀察實驗/cdd-arrm-components/)的那個，對象是一家小吃店的老闆和四到八個員工。這幾天我沒改程式，先把畫面重畫成可以點的 wireframe（只畫版面和流程的示意圖）。

舊草稿是照現在的程式畫的桌機長頁。用起來要在頁面之間來回切，有些功能還找不到入口，這兩點是我最想改掉的。新草稿手機和桌機都畫了，走 Apple 的毛玻璃風格。截圖中裡面的店名、人名和金額都是虛構的。

## 改版前後

下面都用桌機版比。舊版左邊是一整排選單，新版收成底部五個入口，設定放到右上角的齒輪。

### 排班

舊版的班表總覽和班表管理是兩個分頁，新版併成一張，排的班和實際出勤在同一格看，要先決定的事放在右邊。

<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/old-staff.webp" alt="改版前的員工排班頁，左側是選單，上方分成班表總覽、班表管理、員工戰力三個分頁，下面是只寫時間的一週班表。">
  <figcaption>改版前，虛線框是示意圖上切換狀態用的</figcaption>
</figure>

<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/new-desk-staff.webp" alt="改版後的排班頁，中間是八個員工的一週班表，用色塊標出上班時段，右側是要先決定的事和幫員工請假，底部是五個入口。">
  <figcaption>改版後</figcaption>
</figure>

### 今日記帳

從七個分頁收成一頁，看 POS 帶進來的銷售、修正份數和標店休。

<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/old-daily.webp" alt="改版前的每日記帳頁，有人流、商品銷售、耗損紀錄等七個分頁，畫面上是人流與工時的輸入欄位。">
  <figcaption>改版前</figcaption>
</figure>

<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/new-desk-today.webp" alt="改版後的今日記帳頁，左側是菜色分類，中間是各道菜的份數加減，右側是今天營業和總營收。">
  <figcaption>改版後</figcaption>
</figure>

### 營運趨勢

人流拿掉了，第一眼是營收、毛利和人事成本，POS 的匯入和連線設定也搬到這頁。

<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/old-trends.webp" alt="改版前的營運趨勢頁，有銷售額、總成本等四張數字卡，一張收支趨勢折線圖和當週人流。">
  <figcaption>改版前</figcaption>
</figure>

<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/new-desk-trends.webp" alt="改版後的營運趨勢頁，上方是總營收、毛利、人事成本和人事成本率，下面是五張圖表和加圖表的按鈕。">
  <figcaption>改版後</figcaption>
</figure>

### 菜單

舊版的「商品與配方」在主選單，新版改叫菜單、收到設定裡，每道菜的成本自己填。

<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/old-products.webp" alt="改版前的商品與配方頁，表格列出商品、售價、配方成本和毛利，每列有編輯、封存、刪除。">
  <figcaption>改版前</figcaption>
</figure>

<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/new-desk-menu.webp" alt="改版後的菜單頁，左側是分類，右側表格列出菜名、售價、成本、毛利率和備註。">
  <figcaption>改版後</figcaption>
</figure>

## 畫面獨立，資料共用

新版每個入口是自己的畫面，背後的資料只有一份。老闆底部是營運趨勢、排班、AI 分析、今日記帳、員工薪資；店員是排班、今日記帳、打卡、我的薪資、設定。

<div>
<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/new-owner-ai.webp" width="300" alt="老闆的 AI 分析頁，底部中間的大按鈕是 AI 分析。">
  <figcaption>老闆中間那顆大按鈕是 AI 分析</figcaption>
</figure>
<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/new-clerk-punch.webp" width="300" alt="店員的打卡頁，列出今天三個時段，底部中間的大按鈕是打卡。">
  <figcaption>店員中間那顆是打卡</figcaption>
</figure>
</div>

要用到別頁的功能就原地打開那張表單，上面有「返回」，存完回到本來的位置。

### 請假

店員從打卡頁請，老闆從班表或薪資單幫人請，用的是同一張表單。

<div>
<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/leave-from-schedule.webp" width="300" alt="老闆在排班頁打開的請假表單，上面多一列員工名字可以選，日期已經帶好。">
  <figcaption>老闆從班表代請，多一列選人，日期先帶好</figcaption>
</figure>
<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/leave-from-punch.webp" width="300" alt="店員在打卡頁打開的請假表單，有月曆、請哪一段和假別。">
  <figcaption>店員從打卡頁請</figcaption>
</figure>
</div>

### 加薪、減薪

某一天要多給或少給，可以在薪資單點，也可以在班表點那個人那天、按「加減薪」。時間兩邊都能改，錢只在薪資改，班表上那顆只是捷徑。

<div>
<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/bonus-from-schedule.webp" width="300" alt="從排班頁打開的表單，標題是阿傑 12/25 給多少，系統算的 800 元，這天給 1600 元，備註國定假日算兩倍。">
  <figcaption>從班表進來</figcaption>
</figure>
<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/bonus-from-payslip.webp" width="300" alt="從員工薪資頁打開的同一張表單，標題、金額和備註都一樣。">
  <figcaption>從薪資單進來，打開的是同一張</figcaption>
</figure>
</div>

示意圖上的薪資也只算一次，老闆看的薪資單和店員的「我的薪資」，數字是同一個。

<div>
<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/payslip-owner.webp" width="300" alt="老闆看的阿傑 12 月薪資單，總額 24,600 元，列出上班時數、請假和兩筆加薪。">
  <figcaption>老闆看阿傑的薪資單</figcaption>
</figure>
<figure>
  <img src="/bloger/images/wireframe-one-data-many-entries/payslip-clerk.webp" width="300" alt="阿傑自己的我的薪資頁，12 月到今天是 24,600 元，薪水異動列出同樣兩筆加薪。">
  <figcaption>阿傑自己看到的</figcaption>
</figure>
</div>

公告也一樣，每頁上方的公告條，和營業時間頁的公休日捷徑，打開的都是「公告與店休」。

## 同一顆按鈕不重複放


捷徑一多，很容易變成同一顆按鈕到處都是。所以同一個畫面裡，一件事只放一個入口。

每頁第一眼只放最重要的事，少用的往裡收，但要處理的提醒不能藏。

