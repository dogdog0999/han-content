---
title: 聽鍵盤的聲音，猜得出按了哪個鍵嗎
date: 2026-12-30T02:30:00
category: 觀察實驗
tags: [聲音側通道, 鍵盤, Web Audio, 資安, side project]
wordCount: 1500
readingTime: 6
excerpt: 用自己的鍵盤試「聽聲猜鍵」。只認四個鍵，電腦麥克風的自我檢查到 80~99%，手機則比較差。
badge: KEY
---

上次玩[用聲音把照片傳給舊手機](/bloger/posts/觀察實驗/sstv-photo-over-sound/)，之後我冒出另一個念頭：鍵盤打字手機收得到聲音，那能不能猜出按的是哪個鍵？

這類手法叫聲音側通道，意思是不直接拿資料，而是從聲音這種順便漏出來的東西推回去。我做了一個小網頁來試，先只認 A、L、空白鍵、Enter 四個鍵，聲音不存檔也不上傳。

<figure>
  <video controls preload="none" playsinline width="360" height="640" poster="/bloger/images/guess-keys-by-sound/keys-demo-poster.jpg" src="/bloger/images/guess-keys-by-sound/keys-demo.mp4"></video>
  <figcaption>用電腦麥克風教完之後的樣子，畫面中間的大字是網頁猜的鍵。可以開聲音聽。</figcaption>
</figure>

## 一聲喀，怎麼推出是哪個鍵

耳朵聽起來都是喀，可是每個鍵喀得不太一樣。網頁的做法是把每一下變成一串數字，再拿去跟之前聽過的比。

<figure>
  <img src="/bloger/images/guess-keys-by-sound/how-it-guesses.steps.svg" alt="步驟動畫：先在聲音裡找到敲擊，剪下 0.04 秒切成敲下的瞬間和餘音，各量 24 種高低音的強弱，再跟教過的比，最像的是 L" width="520" height="440">
  <figcaption>可以點步驟看。拿第一支影片的聲音實際算的，示範的這一下是 L。</figcaption>
</figure>

**找到那一下。** 網頁一直拿現在的聲音跟最近 2 秒的背景比，能量突然大 15 倍、接著 10 毫秒還有聲音，才算敲了一下。敲到之後 0.22 秒先不理，免得把放開按鍵的聲音又算一次。

**剪下 0.04 秒。** 前 12 毫秒是敲下的瞬間，後面是餘音，兩段分開看。

**量成 48 個數字。** 每段分成 24 個頻帶（300 到 7200 Hz，低音分得比較細），量每一帶有多強，有點像音響上跳動的那排長條。最後扣掉平均，敲重敲輕的影響就小很多。這串數字等於那一下的指紋。

**先教它。** 照畫面指定的鍵敲，網頁把指紋和鍵名一起存起來，沒有訓練什麼模型。所以教跟猜要用同一把鍵盤、同一支麥克風。

**猜。** 新的一下進來，跟存著的每一下算距離，就是 48 個數字兩兩相減、平方、加起來，挑最近的三下投票，愈近的票愈重。

指紋為什麼會不一樣，合理的解釋是每個鍵位置不同（像敲桌子的不同地方）、離麥克風遠近不同，空白鍵這種長鍵底下還多一根平衡桿。這幾點我沒有拆開驗證。

## 整串一起猜

我另外做了注音版。詞表有 8 個詞，每個都剛好 6 個鍵，例如「你好」是 `su3cl3`；先教其中 6 個詞，各打 3 次。

猜的時候不逐鍵決定。它拿每個候選詞一格一格問「這一下離那個鍵多遠」，六格合起來算分，最近的詞就是答案。

<figure>
  <video controls preload="none" playsinline width="360" height="640" poster="/bloger/images/guess-keys-by-sound/zh-demo-poster.jpg" src="/bloger/images/guess-keys-by-sound/zh-demo.mp4"></video>
  <figcaption>真鍵盤打「你好」和「我好」，兩次都猜對，第二像的都是「很好」。</figcaption>
</figure>

畫面上那排藍格子是一個鍵一個鍵認的結果。「你好」該是 <code>s u 3 c l 3</code>，它認成 <code>3 3 3 c 1 3</code>，只中三格；「我好」更慘，只中兩格。整串比卻都對，因為不用每格都排第一，六格合起來離正確的詞最近就行。

<figure>
  <video controls preload="none" playsinline width="640" height="360" poster="/bloger/images/guess-keys-by-sound/zh-nihao-poster.jpg" src="/bloger/images/guess-keys-by-sound/zh-nihao.mp4"></video>
  <figcaption>打「你好」那幾秒，右邊是同一段聲音的波形。六下都看得到，每下按下和放開各響一次。</figcaption>
</figure>

別高興得太早，真鍵盤只試了這兩次，兩個都是教過的詞，它也只能從那 8 個裡挑。

## 試了三次

回到四個鍵的版本。下面的正確率是「自我檢查」，每次拿掉一下、用其他的猜它，通常比實際敲的時候高；亂猜大約 25%。

| 收音 | 怎麼教 | 正確率 |
|---|---|---|
| 手機 | 每個鍵連續敲 15 下 | 85% |
| 手機 | 每組 5 下，四個鍵輪流 | 75% |
| 電腦麥克風 | 每組 10 下輪 2 次，換鍵停 2 秒 | 92% |

<figure>
  <img src="/bloger/images/guess-keys-by-sound/phone-results.webp" alt="手機上兩次的結果畫面：左邊自我檢查正確率 85%，右邊 75%，各列出四個鍵猜對幾下" width="820" height="384">
  <figcaption>手機收音的兩次，左邊 85%，右邊 75%。</figcaption>
</figure>

改成輪流教，是怕一個鍵一口氣敲完，它記到的是那段時間的狀況。可是 5 下太短，換鍵時手還沒停就被收進去了。手機為什麼比較差我沒有驗證，可能是手機瀏覽器收音會掉樣本，也可能是擺的位置挪動了；三次的教法和裝置都不同，不能算在單一原因頭上。

## 沒教過也行嗎

我的網頁不行，但研究上有辦法。一種是先拿到答案，例如視訊時對方一邊聽你打字，一邊看得到你送出的字；另一種是把聲音像的分成一堆，再靠語言規律猜哪堆是哪個字母，很像解代換密碼，不過需要夠長的正常句子。

[2009 年的研究](https://people.eecs.berkeley.edu/~tygar/papers/Keyboard_Acoustic_Emanations_Revisited/tiss.preprint.pdf)就是走第二條路，拿 10 分鐘打英文的錄音，不必事先標註按了什麼，最多認出 96% 的字元。[2023 年的研究](https://arxiv.org/pdf/2308.01074.pdf)認 36 個鍵，手機錄音 95%、Zoom 錄音 93%，訓練和測試是同一台 MacBook。今年 7 月還有[一則報導](https://cyberinsider.com/new-ai-attack-can-reconstruct-typed-text-from-keyboard-sounds/)說，聽 100 到 150 下後，實驗室裡能還原超過 99%（我只看了報導，沒讀論文）。

連 75% 都不算沒用。假設四個鍵一樣常敲、猜錯平均落在另外三個，75% 代表每下已經漏掉約 0.8 位元，而分清四個鍵也才需要 2 位元。[夏農 1951 年估過](https://www.nokia.com/bell-labs/publications-and-media/publications/prediction-and-entropy-of-printed-english/)，英文有前後文時，每個字母只剩大約 0.6 到 1.3 位元的不確定。兩邊條件不同、不能直接相減，但只聽到一部分，剩下的有機會靠前後文補回來。

## 怎麼防

打密碼時把麥克風靜音，或讓密碼管理器自動填入，根本不用敲。

我只拿自己的鍵盤玩；同樣的東西拿去聽別人打字，就是竊聽了。
