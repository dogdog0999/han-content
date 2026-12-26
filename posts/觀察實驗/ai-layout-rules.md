---
title: 生成式 AI 開發的成果，回頭發現版面規則也沒定好（下）
date: 2026-12-26T01:14:00
category: 觀察實驗
tags: [生成式 AI, CSS, 版面, 設計系統, UX]
wordCount: 1300
readingTime: 5
excerpt: 同一個版面在 CSS 裡有很多種都對的寫法。記下要先定的排版規則、和 AI 討論畫面的順序，以及這套方法管不到的地方。
badge: UI
---

[上篇](/bloger/posts/觀察實驗/cdd-arrm-components/)講的是整理手上這個用生成式 AI 開發的餐飲營運系統。畫面寫法會亂的原因之一，是同一個畫面在 CSS 裡有太多種都對的寫法，AI 每次挑的不一樣。

所以專案得在 CSS 上面再訂一層自己的用法，同一件事只留一種寫法。顏色用 token（先取好名字的固定值）收成固定幾個，版面寫法也可以比照：

- 排版方式挑一種當預設（例如 Flexbox）包成元件，Grid 只用在有欄又有列的格子。
- 元件之間的距離只用 `gap` 加間距 token，不臨時補 `margin`。
- 置中只留一種寫法。
- 讓 AI 從這些排版元件組畫面，其他寫法用 [stylelint](https://stylelint.io/)（檢查 CSS 的工具）擋掉。

這四條目前只做了一部分。間距的數值改用 token，原本 715 處直接寫數字的地方改掉了，新增的會被檢查擋下。置中還沒規定，`place-items: center`、`justify-content: center`、`margin: 0 auto` 三種寫法專案裡都有。

## 排版也要有元件和規則

我們登記的元件多半是按鈕、欄位、提示這種看得見的東西，管間距和換行的排版元件一個也沒有。整理完的版本裡還看得到這種情況，同樣三顆換週按鈕，兩頁排得不一樣。

<figure>
  <img src="/bloger/images/ai-layout-rules/real-week-buttons.webp" width="410" alt="班表總覽頁的上一週、本週、下一週排成一列；班表管理頁的下一週掉到第二行。">
  <figcaption>實機畫面，示範資料，手機寬度。</figcaption>
</figure>

管排版的這類元件，[Every Layout](https://every-layout.dev/layouts) 叫它 layout primitives（版面元件），畫面用套的，不用手擺。

<figure>
  <img src="/bloger/images/ai-layout-rules/layout-primitives.svg" alt="四種版面元件的示意：Stack 上下排列、Cluster 放不下就換行、Sidebar 窄欄配寬欄、Grid 格子一樣寬。">
  <figcaption>示意。四種常見的版面元件。</figcaption>
</figure>

token 管的是值，怎麼擺還要另外講。[接近](https://www.nngroup.com/articles/gestalt-proximity/)、相似、[共同區域](https://www.nngroup.com/articles/common-region/)是 Gestalt（格式塔心理學）講眼睛怎麼分組的原則，再加上對齊，畫面讀起來順不順多半看這幾件事。

<figure>
  <img src="/bloger/images/ai-layout-rules/gestalt-grouping.svg" alt="接近、相似、對齊、共同區域四組對照，左欄雜亂，右欄看得出哪些是一組。">
  <figcaption>示意。同樣的東西，左邊和右邊只差在擺法。</figcaption>
</figure>

一個區域只放一顆主要按鈕，這條我們有寫下來，字級也收成 token 了。

<figure>
  <img src="/bloger/images/ai-layout-rules/one-primary-action.svg" alt="沒定規則時三顆按鈕一樣重、字級相近；有定規則時只有一顆主要按鈕，字級分出層次。">
  <figcaption>示意。哪個最重要，看一眼就知道。</figcaption>
</figure>

基線節奏（文字像寫在同一張橫線紙上，跨欄也對得齊）則還沒定。

<figure>
  <img src="/bloger/images/ai-layout-rules/baseline-rhythm.svg" alt="左邊兩欄的文字行高低不齊，右邊兩欄都落在同一組基線上。">
  <figcaption>示意。右邊的虛線就是基線。</figcaption>
</figure>

規則的部分想往下看，[Refactoring UI](https://refactoringui.com/) 講怎麼分主次、怎麼留間距，很實用。

## 下次怎麼和 AI 談畫面

下次我想由上往下一層一層談，不讓 AI 從「做首頁」直接跳到一堆 CSS。上篇的 CDD 由小組到大，講的是做元件的順序；這裡是拿現成的元件組頁面，所以從整頁要傳達什麼談起。

開口前先把約定貼給 AI，包括用詞、元件清單、token、允許哪些 CSS 寫法，並講明只能用現成的，缺了就停下來問。

<figure>
  <img src="/bloger/images/ai-layout-rules/three-layers.steps.svg" alt="和 AI 討論畫面的三層：第一層列資訊並併掉重複的一項，第二層用元件名排出兩種組法，第三層從 token 裡挑間距，出現 17px 就停下來補規則。">
  <figcaption>示意。例子是假想的冒險遊戲首頁，跟上面的餐飲系統無關。每一層定了才往下談，可以點步驟一步一步看。</figcaption>
</figure>

**第一層只談意義。** 給情境和目標，請 AI 列出這頁要傳達哪些資訊、誰主誰次、哪些重複可以合併，重複的在這一步就拿掉。

> 我們要做首頁，先別碰視覺。使用者打開 App，主要想接續上次的冒險。請列出這頁要傳達的資訊、標出主次，指出重複或可合併的。只回資訊，不要描述畫面。

**接著談組合**，用元件名講，像素先不管。要它給兩三種組法和各自的取捨；只給一個答案的話，我只能照收或退回。接著追問「為什麼 ContinueCard 放最上面」，它說不出是為了哪個目標，就是在猜。

> 用 ContinueCard、StoryCard、MiniPlayer、Filter 組出這頁，給兩種組法和取捨。不准新造元件，不准寫 CSS。

**間距、字級這些細節放最後**，而且只從 token 裡挑。問「這裡用 `spacing-md`（中間距）還是 `spacing-lg`（大間距）」，別問要幾 px。它要是直接報 px 數字，代表現有的 token 不夠用，停下來補規則，不讓它自己填。

## 這套方法管不到哪裡

規則定得再多，還是有些事得靠人判斷。美感、語氣、品牌個性就抓不到；要是真能全部寫成規則，大家的產品大概會長得一模一樣。

規則也有成本，要寫、要維護，還會拿掉彈性，多到某個程度，想做一個特別的活動頁都會被整套系統擋住。所以只收常常重複、又有明確答案的事，並且留一條合法的破例管道；我們的自動檢查就有例外清單，逐筆登記原因。

什麼時候該改規則，規則自己決定不了。上篇的 ARRM 只分無障礙的工作由誰做，要不要為新情況多立一條，還是得有人看；在這個專案裡，沒定案的由我拍板。

另外，這些規則只管畫面一不一致。功能一開始就想錯的話它幫不上忙，我們是不是在做對的東西，得另外問。
