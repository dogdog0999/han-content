---
title: 在 Cloudflare 幫自己的網域開了信箱
date: 2026-12-05
category: 經驗學習
tags: [Cloudflare, Email Routing, DNS, 信箱]
wordCount: 700
readingTime: 3
excerpt: 用 Cloudflare 的 Email Routing 幫自己的網域開了信箱。記錄設定的每一步和測試結果。
badge: 信箱
---

我在 Cloudflare 幫自己的網域開了信箱，現在有 `名字@我的網域` 這種位址可以收信。這篇把設定過程記下來。

我用別的 Gmail 寄了幾封測試信到新位址，Cloudflare 的活動記錄裡四封都顯示已接收，最後一封的主旨是「你有自己的信箱了」：

<figure>
  <img src="/bloger/images/cloudflare-email-routing/activity-log.png" alt="Cloudflare Email Routing 的活動記錄，列出四封測試信，寄件者與收件者已打馬賽克">
  <figcaption>活動記錄裡的四封測試信。寄件者和收件者的信箱都打了馬賽克。</figcaption>
</figure>

**先講清楚：Email Routing 不是信箱，是轉寄。**

它不會幫我存信，只是把寄到網域位址的信，轉到我原本就有的 Gmail。所以「開信箱」其實是設定規則：寄到這個位址，就轉去那個信箱。

## 第一步：登記要轉寄到哪裡

先到「目的地地址」填原本的 Gmail。Cloudflare 會寄一封驗證信，確認這個信箱真的是我的，狀態變成「已驗證」才能拿來當轉寄目的地。後台上寫得很直接：每個地址都必須先由所有者驗證。

<figure>
  <img src="/bloger/images/cloudflare-email-routing/destinations.png" alt="目的地地址頁面，兩個信箱狀態皆為已驗證，信箱已打馬賽克">
  <figcaption>兩個目的地都是「已驗證」。</figcaption>
</figure>

## 第二步：建立路由規則

左邊是網域上的位址，右邊是轉寄的目的地。我建了兩條，各自轉到一個 Gmail。

最上面還有一條「全域捕獲」，動作是丟棄，目前是停用的，也就是只有我列出來的位址會被處理。

<figure>
  <img src="/bloger/images/cloudflare-email-routing/rules.png" alt="路由規則頁面，兩條啟用中的轉寄規則與一條停用的全域捕獲，信箱已打馬賽克">
  <figcaption>兩條轉寄規則，加上停用的全域捕獲。</figcaption>
</figure>

## 第三步：DNS 記錄

要讓外面的郵件伺服器知道「這個網域的信該送去哪」，網域要有 **MX 記錄**，它就是郵件的收件地址簿。啟用 Email Routing 時，Cloudflare 自己在 DNS 加了三筆 MX，指向它的 `route1`、`route2`、`route3` 三台郵件伺服器。

<figure>
  <img src="/bloger/images/cloudflare-email-routing/dns-mx.jpg" alt="設定頁面的 DNS 記錄，列出 MX 記錄，標示已鎖定">
  <figcaption>MX 記錄，標示「已鎖定」，由 Cloudflare 管理。</figcaption>
</figure>

另外還加了兩筆 **TXT 記錄**：一筆是 SPF，說明哪些伺服器可以代表這個網域寄信；一筆是 DKIM，放簽章用的公鑰，讓收信方驗證信沒被改過。這兩筆的內容值我打了馬賽克。

<figure>
  <img src="/bloger/images/cloudflare-email-routing/dns-txt.png" alt="DNS 記錄中的 DKIM 與 SPF 兩筆 TXT 記錄，內容值已打馬賽克">
  <figcaption>DKIM 與 SPF 兩筆 TXT，值已打馬賽克。</figcaption>
</figure>

## 測試

設完之後，我用別的 Gmail 寄信到新位址，也用其中一個目的地的 Gmail 寄信到另一個位址。概覽頁顯示過去 7 天總接收量 4、已送達／已轉寄 4，沒有掉信。

<figure>
  <img src="/bloger/images/cloudflare-email-routing/overview.jpg" alt="Email Routing 概覽頁，總接收量 4，已送達／已轉寄 4">
  <figcaption>概覽頁：收了 4 封，轉寄了 4 封。</figcaption>
</figure>

## 實際信箱收到

最後放一張轉寄過來的那封「呱呱呱」，在原本的 Gmail 收件匣裡的樣子：

<figure>
  <img src="/bloger/images/cloudflare-email-routing/gmail-received.png" alt="Gmail 收件匣裡收到轉寄過來的測試信，主旨為呱呱呱，寄件人與收件位址已打馬賽克">
  <figcaption>轉寄過來的測試信，直接出現在原本的 Gmail。寄件人與收件位址打了馬賽克。</figcaption>
</figure>
