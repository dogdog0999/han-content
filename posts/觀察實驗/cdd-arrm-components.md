---
title: 生成式 AI 開發的成果，回頭發現 CDD、WCAG 沒定義好（上）
date: 2026-12-26T01:13:00
category: 觀察實驗
tags: [生成式 AI, CDD, CSS, 設計系統, WCAG, ARRM, 無障礙]
wordCount: 1300
readingTime: 5
excerpt: 生成式 AI 寫出來的畫面能用，寫法卻各走各的。記下原因、CDD 的元件要定義什麼，以及無障礙的事該由誰負責。
badge: CDD
---

手上這個用生成式 AI 開發的餐飲營運系統，畫面能用，回頭看卻是同一件事好幾套寫法，光是錯誤訊息就散在 27 個地方。元件和無障礙要做到哪裡，一開始都沒定清楚。

12/16 到 12/23 這一週，我和前後接手的 AI 整理了一輪。現在登記了 22 個共用元件和固定做法、57 條行為契約（元件保證會怎麼動，例如按 Escape 要能關掉）。那些錯誤訊息和另外約 41 處提示併進同一個提示元件 `InlineNotice`，四種分頁外觀併成一種，13 個瀏覽器內建的彈出警告框（`window.alert`）也換掉了。

## AI 為什麼每次寫得不一樣

CSS 的語法很嚴格，可是同一個畫面有太多種都對的寫法。版面用 Flexbox 排得出來，Grid、inline-block、absolute 也行；間距可以靠 `gap`、`margin`、`padding`，甚至塞一個空的 div；置中的寫法又更多。

生成式 AI 的輸出帶有機率，這些寫法在它看來都說得通，這次挑 Flex、下次挑 Grid，今天寫 `gap: 16px`、明天寫 `margin-bottom: 16px`。畫面看起來差不多，底下的結構卻各走各的。

<figure>
  <img src="/bloger/images/cdd-arrm-components/same-look-different-css.svg" alt="左邊用 flex 加 gap: 16px，右邊用 grid 加 margin-bottom: 16px，兩邊排出位置相同的三個色塊；右邊的容器底部多出 16px。">
  <figcaption>示意。三塊的位置一樣，右邊的外框卻高了 16px，後面再接東西，間距就不同了。</figcaption>
</figure>

## CDD 在定義什麼

CDD（Component-Driven Development，元件驅動開發）就是讓畫面從元件組起來。[componentdriven.org](https://www.componentdriven.org/) 的做法是一次做一個，單獨把它的各種狀態定義好，接著組成表單、清單這類大一點的元件，最後才組頁面、接資料。每個元件要有清楚的 API（外面可以傳什麼進去）和固定的一組狀態。它是社群整理出來的做法，不是 W3C（制定網頁標準的組織）的標準。

我的順序反過來，畫面早就做好了，是回頭把重複的部分收成元件。每個元件在登記表（一份記著所有元件的清單檔）裡有一筆，節錄起來長這樣：

```json
"InlineNotice": {
  "status": "stable",
  "a11y": "錯誤用 role=alert，其餘 role=status；圖示 aria-hidden，語氣不只靠顏色",
  "behaviors": [{
    "text": "錯誤立即朗讀（alert），其餘禮貌朗讀（status）",
    "test": "component-contracts.test.tsx::錯誤用 alert，其餘用 status"
  }]
}
```

`a11y` 那行寫螢幕報讀軟體（把畫面念給視障者聽的工具）會得到什麼，`behaviors` 寫元件保證的動作，`test` 指向看著這條規則的測試。

## CDD 為什麼重要

收成元件之後，同一件事只寫在一個地方，要改就改一次。另一個原因跟 AI 有關，接手的 AI 在不同時間做事，彼此看不到對方，寫下來的定義和測試才能讓它們做出同一套東西。

## 元件做好了，使用的地方還是會歪

共用元件本來保證輸入框至少 44px 高，手指才點得準，數字欄卻被頁面自己寫的 `min-height: 35px` 蓋掉，加上內距也只有 38px。修法是改回讀共用的高度值。

```diff
 .number-with-unit input {
-  min-height: 35px;
+  min-height: var(--cw-control-height);
```

儲存成功的提示也出過事。提示元件有個「同一則只跳一次」的開關，是用來擋程式自己重複發出的訊息。設定頁卻把它用在儲存按鈕上，第二次起明明存成功，畫面也沒反應，使用者看不出有沒有存到。

元件沒壞，是用的地方開錯了。我們把什麼情況不能開寫進程式註解，再補一個「連按兩次要有兩次回應」的測試。

## WCAG 要做到哪、由誰負責

[WCAG](https://www.w3.org/TR/WCAG22/) 是 W3C 的網頁無障礙指引，分 A、AA、AAA 三級，一般以 AA 為目標。整理前，進貨單據頁有 8 種淺灰字和背景的對比值（越高越清楚）只有 3.3 到 4.1，AA 要求 4.5；輸入框邊框更只有 1.4 左右，要求是 3。

[ARRM](https://www.w3.org/WAI/planning/arrm/) 全名是 Accessibility Roles and Responsibilities Mapping，出自 W3C 推動網頁無障礙的 WAI，目前標示為草稿。它幫團隊在專案早期就把無障礙工作分給各個角色，每項任務的角色分主責、協助、需要諮詢三種。

我把改掉的幾件事，拿去查它的[對照表](https://www.w3.org/WAI/planning/arrm/wcag-sc/)，中間那欄是 WCAG 的條號。

| 改了什麼 | WCAG | 主責角色 |
|---|---|---|
| 淺灰字加深 | 1.4.3 文字對比 | 視覺設計 |
| 輸入框邊框拉到 3:1 | 1.4.11 非文字對比 | 視覺設計 |
| 警告和錯誤不只靠顏色分 | 1.4.1 顏色的使用 | 視覺設計、UX 設計 |
| 觸控目標補到 44px | 2.5.5 目標尺寸 | 視覺設計 |
| 讓報讀軟體認得每個元件 | 4.1.2 名稱、角色、值 | 前端、UX 設計 |

表裡觸控目標（手指點的範圍）的 44px 是最嚴的 AAA 等級，AA 只要求 24px。

我覺得 ARRM 重要，是因為無障礙很容易被當成前端最後補的事，可是表裡的對比、顏色和點擊範圍，在設計階段就要有人決定。CDD 管一個元件要寫清楚哪些東西，ARRM 管其中無障礙的部分由誰負責；兩個搭著看是我自己的想法，原始文件沒有把它們連在一起。

目前的登記表寫了每個元件的無障礙要求，還沒有「誰負責」這一欄。

版面寫法怎麼收、之後怎麼和 AI 談畫面，寫在[下篇](/bloger/posts/觀察實驗/ai-layout-rules/)。
