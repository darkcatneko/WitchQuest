# 山中小屋(Betrayal at House on the Hill)研究筆記:規則、結構、策略與設計評析

> 研究日期:2026-12-14。每條規則皆標示所屬版本(1E=2004 初版、2E=2010 二版、WW=Widow's Walk 擴充、BG=Betrayal at Baldur's Gate、Legacy=Betrayal Legacy、MM=Betrayal at Mystery Mansion、3E=2022 三版)。
> 來源限制說明:官方規則書 PDF(Wizards/Hasbro)檔案過大或為壓縮串流,無法直接讀取;2E 規則改以 UltraBoardGames 的規則書轉錄頁為主,3E 規則以 GeekDad 與 TheGamer 的規則說明為主。BoardGameGeek API 與 Fandom wiki、PTT 均拒絕自動抓取(401/402/403)。凡未能以來源驗證者,一律放在各節「Gaps」並標註「研究者記憶、未驗證」。

---

## 1. 核心規則:回合結構、移動、四項能力值、房間板塊發現、房間符號、特殊房間

### Takeaway
山中小屋的探索迴圈極簡:「用 Speed 走格子 → 穿過沒有板塊的門就翻一張符合樓層的房間 → 房間符號強制抽 Event/Item/Omen 並結束移動」。所有的決策張力都來自「開門=抽一張未知板塊+一張未知卡」這個單一動作,而房間本身的常駐效果(屏障房、單向通道、傷害房)才是把隨機地圖變成「地形決策」的部分。

### Cited Findings

**基本資料(全版本)**
- 3–6 人,遊戲時間 30 分鐘至 2 小時;原設計者 Bruce Glassco,開發為 Rob Daviau、Bill McQuillan、Mike Selinker、Teeuwynn Woodruff;Avalon Hill(Hasbro)出版 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill)
- 遊戲分兩階段:第一階段合作探索隨機拼成的鬼屋;第二階段「作祟(Haunt)」開始後通常一人成為叛徒(traitor),雙方各有秘密目標 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill)

**配件數量**
- [2E] 44 張房間板塊+1 張起始板塊(Entrance Hall/Foyer/Grand Staircase 三格連體)、6 個角色模型與 6 張雙面角色卡、30 個塑膠夾、8 顆骰、13 張 Omen、22 張 Item、45 張 Event、291 個 token、2 本作祟書(Traitor's Tome、Secrets of Survival) — [UltraBoardGames 2E 規則轉錄](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [3E] 3 張起始板塊+42 張房間板塊、74 張卡(Event/Item/Omen 合計)、5 張劇本卡(scenario card)、8 顆骰、114 個 token、6 張雙面角色板與 6 個模型、2 本作祟書 — [GeekDad 3E 評介](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/)
- [全版本] 骰子為特製六面骰:兩面 0、兩面 1、兩面 2(每顆期望值 1) — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/);[Quantifying Strategy](https://www.quantifyingstrategy.com/2020/11/the-haunt-roll-in-betrayal-games.html)

**設置與回合(2E)**
- 起始擺放 Basement Landing、Entrance Hall 連體板塊、Upper Landing 三塊並彼此分開;所有人從 Entrance Hall 出發;下一個生日最近的人先手,順時針進行 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 回合內可以任意順序做任意次數的:移動(至多等於目前 Speed 的格數)、發現新房間、嘗試擲骰、使用 Item/Omen;攻擊每回合一次且僅在作祟開始後 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 因遊戲效果抽卡會結束該回合的移動 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)

**四項能力值與傷害**
- 四項能力:Might、Speed(肉體)、Knowledge、Sanity(精神);角色卡上以夾子標示,起始值為綠色格 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 能力檢定(trait roll):擲等同該能力目前數值的骰子並加總 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [2E] 肉體傷害由玩家自行分配扣在 Might 及/或 Speed;精神傷害扣在 Sanity 及/或 Knowledge — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [2E] 作祟前能力值不會低於最低數值(不會死);作祟後任一能力降到骷髏即死亡 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [3E] 同樣規則:探索階段玩家不會死,能力不會低於骷髏上方的最低值 — [TheGamer](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- [3E] 新增術語:general damage(通用傷害,可扣任一能力)、heal、bury、critical、special action、line of sight — [TheGamer](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)

**房間板塊的發現**
- [2E] 穿過一扇後面沒有房間的門時,翻開牌堆頂板塊;若其背面標示的樓層符合你所在樓層(ground/basement/upper)就接上並進入;若不符合,面朝下棄置並繼續翻到符合為止;部分板塊可用於多個樓層 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [2E] 擺放時盡可能讓門對門;屋內的門永遠是開的,只有大門(front door)永遠上鎖,除非劇本允許否則不能離開房子 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [2E] Grand Staircase 連到 Upper Landing;Stairs from Basement 經暗門通往 Foyer,在該房被發現前無法使用 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [3E] 區域稱為 region(basement、ground floor、upper floor);翻到不符區域的板塊時「bury」到牌堆底;**翻出新板塊後該探索者的移動與回合立即結束**(無論有無符號) — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/);[TheGamer](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)

**房間符號**
- [2E] 第一次發現帶符號的房間時必須在該房結束移動並抽卡:螺旋=Event(唸出、執行、棄置);牛頭=Item(正面朝上保留);烏鴉=Omen(保留,回合結束時做 haunt roll) — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [2E] 牌庫比例:Event 45、Item 22、Omen 13(即約 56% 事件、28% 物品、16% 預兆) — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)

**特殊房間(2E 規則書明載者)**
- Mystic Elevator:進入時擲 2 顆骰決定它移動到哪一層,並接到該層任一可連接的門;每回合只能使用一次 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- Coal Chute:單向滑到 Basement Landing,進入+滑落合計算一格;不能在其上結束回合 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- Collapsed Room:只有第一位發現者必須做 Speed 檢定;之後的探索者可選擇使用或無視(選擇使用仍受傷);墜落到地下室不算移動格數;第一位墜落者抽一張地下室板塊放置並放上「Below Collapsed Room」標記 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- Vault:開啟後放上「Vault Empty」標記 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 屏障房(barrier rooms:Chasm、Catacombs、Vault、Tower):要穿越到房間另一側需通過板塊上指定的能力檢定,每回合只能嘗試一次;穿越不耗移動格;失敗則不能通過但可退回;怪物無視屏障 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- Catacombs 對英雄是已知險地:需通過困難的 Sanity 檢定才能穿越,而叛徒可無視 — [TheGamer(搜尋摘要)](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- 多數房間只是「抽一張 Item/Event/Omen」;特殊房間則可能「強制檢定否則結束回合或受傷」、「每局一次的加成」、或「把你丟進地下室」 — [hyphz 逐劇本評析](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- 地下室出口問題:24 張可放地下室的板塊中,只有 Stairs From Basement 與 Mystic Elevator 能讓玩家離開地下室;抽牌規則可能讓樓梯被洗過去,把玩家困在地下室 — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- 許多事件卡是負面的,且有數張會把玩家送進地下室(例:Mystic Slide);另有 Secret Stairs、Secret Passage 等事件會在地圖上新增捷徑 — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- [3E] Secrets of Survival 內的劇本會以「板塊屬性」指定地點,例如「具有 Knowledge 的板塊:Furnace、Observatory、Library」 — [3E Secrets of Survival(Scribd 摘錄,搜尋摘要)](https://www.scribd.com/document/799197899/F4541-en-us-betrayal-at-house-on-the-hill-third-edition-secrets-of-survival-book)

**戰鬥與物品(作祟後,2E)**
- 攻防雙方各擲等同 Might 的骰子,高者勝,傷害=差值,平手無傷;精神攻擊(Sanity/Knowledge)造成精神傷害;不能用對手沒有的能力攻擊 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 遠程攻擊(如 Revolver):沿一直線相連的門形成視線,輸了不受傷 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 偷竊:肉體攻擊造成 2 點以上傷害時,可改為偷走一件可交易物品 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 每回合一次可與同房探索者交換物品、丟下或撿起物品;Armor 不可交易;同伴型 Omen(Dog、Girl、Madman)不可交易或丟棄 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 2E 物品舉例:攻擊類 Axe、Blood Dagger、Dynamite、Revolver、Sacrificial Dagger;重擲類 Idol、Lucky Stone、Rabbit's Foot;治療類 Healing Salve、Medical Kit、Smelling Salts — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)

### Inferences
- 整個探索階段的「玩家可控變數」只有三個:(a) 往哪一層走、(b) 要不要開新門、(c) 要不要冒險穿越屏障/使用單向通道。其餘全是抽牌結果。這解釋了為何評論者說它「不是策略遊戲」,同時也說明可移植的核心其實非常小。
- 2E「帶符號房間才結束移動」→ 3E「任何新板塊都結束回合」是一個重要節奏改動:3E 每回合最多翻一張板塊,使每次開門都是整個回合的投資,也縮短單人回合時間。
- 2E 牌庫中 Omen 僅佔 16%(13/80),但 Omen 是唯一推進階段的資源,因此「有 Omen 符號的房間」實際上是全局計時器。
- 樓層堆疊規則(翻到不符樓層就略過)等於把一個牌堆隱性分成三個重疊的子牌庫;地下室板塊最多(24 張可放地下室)而出口最少,這是「地下室=高風險區」的結構來源。

### Gaps
- 以下 2E 房間文字為**研究者記憶、未能以可讀來源驗證**(Fandom wiki 回 402、官方 PDF 無法解析),報告撰寫者若要引用具體數字請先核對實體板塊或 BGG 的房間一覽檔:Gymnasium/Larder/Chapel/Library 分別為「每局一次,在此結束回合可 +1 Speed/Might/Sanity/Knowledge」;Collapsed Room 為 Speed 5+ 否則墜入地下室並受 1 顆骰肉體傷害;Vault 為 Knowledge 6+ 開啟並抽 2 張 Item;Junk Room 離開時 Might 3+ 否則失去 1 Speed;Attic 離開時 Speed 3+ 否則失去 1 Might;Graveyard 離開時 Sanity 4+ 否則失去 1 Knowledge;Pentagram Chamber 離開時 Knowledge 4+ 否則失去 1 Sanity;Furnace Room 在此結束回合受 1 點肉體傷害;Crypt 在此結束回合受 1 點精神傷害;Gallery 可跳到 Ballroom 並受 1 顆骰肉體傷害;Chasm 為 Speed 3+、Tower 為 Might 3+、Catacombs 為 Sanity 6+。
- 「false features」(門對到牆的處理)在所找到的 2E 轉錄中沒有明文;僅有「盡可能門對門」。
- 3E 42 張板塊的完整清單與各區域張數未找到可讀來源。
- 1E 與 2E 的確切配件差異(板塊數、卡片數)未找到可靠來源。

---

## 2. 作祟(The Haunt):擲骰機制、作祟表、叛徒、資訊分割、劇本數量與類型

### Takeaway
作祟是一個「機率遞增的隨機階段切換」:2E 用固定 6 顆骰對比已抽 Omen 數(期望約第 6 張 Omen 觸發,理論上第 1 張就可能觸發),之後各版本改為「骰數=Omen 數、達門檻即觸發」,消除了過早作祟並把觸發提前且收斂。劇本由「哪張 Omen × 在哪個房間」(2E)或「劇本卡 × 哪張 Omen」(3E)決定,雙方各讀一本書形成不對稱隱藏資訊。

### Cited Findings

**觸發機制**
- [2E] 抽到 Omen 的回合結束時擲 6 顆骰;若結果「小於」所有玩家已抽 Omen 總數,作祟開始;擲骰者為 haunt revealer — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [2E] 規則書內文寫「less than」,但其範例卻暗示「小於或等於」;分析文章視範例為印刷錯誤 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php);[Quantifying Strategy](https://www.quantifyingstrategy.com/2020/11/the-haunt-roll-in-betrayal-games.html)
- [2E] 依「6 顆骰、小於 Omen 數」模型計算(由文章公式推導):第 1 張 Omen 觸發機率 0.14%、第 3 張 3.8%、第 4 張 10.7%、第 5 張 23.1%、第 6 張 40.3%、第 7 張 59.7%、第 8 張 77.0%、第 9 張 89.3%;作祟開始時的 Omen 數期望值約 6.03,眾數為 6(26.4%)、其次 7(23.3%)、5(19.6%) — [Quantifying Strategy](https://www.quantifyingstrategy.com/2020/11/the-haunt-roll-in-betrayal-games.html)(文章只明載第 1 張≈0.00137,其餘為依其公式推導)
- [BG, 2017] 擲等同「已翻出 Omen 數」的骰子,總和 6 以上觸發作祟 — [Baldur's Gate 規則書(搜尋摘要)](https://media.wizards.com/2017/avalon_hill/BaBG_Rulebook.pdf);[Tabletop Gaming 評論](https://www.tabletopgaming.co.uk/reviews/betrayal-at-baldurs-gate-review)
- [MM, 2020] 擲等同線索(clue)數的骰子,總和 5 以上觸發;第 9 張線索必定觸發 — [Quantifying Strategy](https://www.quantifyingstrategy.com/2020/11/the-haunt-roll-in-betrayal-games.html)
- [3E, 2022] 計算所有玩家持有的 Omen 數並擲該數量的骰子,總和 5 以上作祟開始;抽到最後一張 Omen 時自動開始 — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/);[TheGamer](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- 後續版本的共同效果:骰數隨 Omen 增加,使作祟更早到來;1–2 顆骰不可能達門檻,因此消除了「極早作祟」;但仍保留長局的非零機率(MM 以第 9 張上限封頂) — [Quantifying Strategy](https://www.quantifyingstrategy.com/2020/11/the-haunt-roll-in-betrayal-games.html)
- [Legacy] Daviau 表示想「把鐘形曲線的兩端磨掉」,讓作祟不會太早也不會太晚,並確保作祟開始後每位玩家都能輪到一回合 — [Nerdist 訪談](https://nerdist.com/article/build-your-own-house-on-the-hill-with-betrayal-legacy/)

**劇本與叛徒的決定**
- [2E] 在作祟書的 haunt chart 上以「觸發的那張 Omen」×「抽到它的房間」交叉查表,得到劇本編號與叛徒是誰;haunt revealer 不一定是叛徒 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [2E] 叛徒常由能力條件指定(如某劇本叛徒為 Might 最高者);多人符合時,若其中一人為 haunt revealer 則由他擔任,否則為 revealer 左手邊最近者 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php);[hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- [3E] 開局時全體共選 1 張劇本卡(共 5 張,其餘收回盒中),它設定探索主題並限定可能出現的劇本;作祟時由 revealer 在劇本卡上找到剛抽的 Omen,得出劇本編號、作祟類型與叛徒 — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/)
- [3E] 劇本卡系統最早出現在 Betrayal at Mystery Mansion — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/)

**資訊分割**
- 叛徒拿 Traitor's Tome 離席閱讀,英雄讀 Secrets of Survival;雙方目標與特殊規則互不公開 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php);[GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/)
- [2E] 叛徒必須宣告自己的行動但不必說明理由 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [3E] 雙方先公開朗讀各自的導言與設置,再分開閱讀其餘部分;行動屬公開資訊,對方可詢問你在做什麼 — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/);[TheGamer](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)

**作祟後規則(2E)**
- 回合順序:叛徒左手邊玩家先開始、順時針;每位英雄→叛徒→怪物回合 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 叛徒能力:可使用或無視非傷害性的房間效果與卡片;可拒絕事件卡效果;在自己回合後操控怪物 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 怪物:回合開始擲等同其 Speed 的骰子決定移動力;多數殺不死,受傷改為「暈眩(stun)」跳過下一回合;無視屏障與非傷害性房間效果;不能探索新房間 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 作祟後,離開有敵人的房間時每個敵人多花 1 格移動(至少仍可移動 1 格) — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 勝利:先完成劇本目標的一方獲勝;英雄方需至少一人存活;部分劇本叛徒死後怪物仍可獲勝 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- [3E] 死亡角色的模型倒在原地,其他玩家可花一個行動拿取其 Item 與 Omen — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/)

**劇本數量與類型**
- 2E 基本版 50 個劇本;Widow's Walk 新增 50 個;3E 為 50 個全新劇本;Mystery Mansion 25 個 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill)
- [3E] 四種作祟類型:無叛徒(No Traitor,全員合作)、一名叛徒、隱藏叛徒(Hidden Traitor)、大亂鬥(Free-For-All) — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/);[TheGamer](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- [Legacy] 51 個新劇本,其中約四分之一只在戰役結束後的自由模式(free play)才可遇到 — [Nerdist](https://nerdist.com/article/build-your-own-house-on-the-hill-with-betrayal-legacy/)
- 3E 擴充:The Werewolf's Journey: Blood on the Moon(2022 年底,新劇本卡+5 個劇本);The Yuletide Tale – Evil Reigns in the Wynter's Pale(2023 年底) — [TV Tropes(搜尋摘要)](https://www.tvtropes.org/pmwiki/pmwiki.php/TabletopGame/BetrayalAtHouseOnTheHill)

### Inferences
- 以 3E 規則(n 顆骰、總和≥5)自行計算(研究者推導,非來源數字;每骰 0/1/2 各 1/3):1–2 張 Omen 觸發機率 0%;第 3 張 4/27≈14.8%;第 4 張 31/81≈38.3%;第 5 張 147/243≈60.5%;第 6 張 561/729≈77.0%;第 7 張≈87.5%。累積:第 4 張前約 47%、第 5 張前約 79%、第 6 張前約 95%;期望約第 4.6 張 Omen 觸發。對照 2E 的期望 6.03、範圍 1–11,3E 的探索階段更短且變異更小。
- 「Omen × 房間」查表(2E)的好處是劇本與當下情境有敘事關聯,但缺點是玩家無法預期主題;3E 的劇本卡讓玩家開局就選「今晚的片型」,把一部分隨機性換成了期待感與可控性。
- 三種非標準類型(無叛徒/隱藏叛徒/大亂鬥)說明此系統本來就支援純合作作祟——對 2–3 人合作遊戲而言,「No Traitor 型作祟」是最直接的參考對象。

### Gaps
- Betrayal Legacy 的 haunt roll 確切門檻未能從來源確認(搜尋只確認「擲等同 Omen 數的骰子」;研究者記憶為「總和 5 以上」,未驗證;且文章指出 legacy 元素會改動此擲骰)。
- 2E 50 個劇本中「無叛徒/隱藏叛徒」各有幾個,未找到可靠統計。
- hyphz 的文章寫「擲 5 顆骰」,與 2E 規則書的 6 顆骰不一致;可能指 1E 或為筆誤,未能釐清 — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/);另 officialgamerules.org 把「骰數=Omen 數」與「小於 Omen 數觸發」混寫,屬不可靠來源 — [officialgamerules.org](https://officialgamerules.org/game-rules/betrayal-at-the-house-on-the-hill/)。

---

## 3. 各版本與衍生作差異

### Takeaway
系列演進方向一致:縮短並收斂作祟前階段(改 haunt roll)、降低規則歧義(公開導言、行動公開、統一術語)、給玩家對劇本主題的選擇(劇本卡)。Legacy 另外加上跨局持久性(傳家寶、分區牌庫、屋外區域),但評論普遍認為核心的隨機與平衡問題「被舒緩而非治癒」。

### Cited Findings
- 1E:2004 年出版(已絕版);獲 2004 Gamers' Choice Award 最佳桌遊 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill)
- 設計淵源:Glassco 於 1995 年設計並投稿給 Avalon Hill,被買下但擱置;Hasbro 收購 Avalon Hill 後才於 2004 年出版(來源為論壇貼文,年份需保留) — [Paizo 論壇(搜尋摘要)](https://paizo.com/threads/rzs2ii8y)
- 1E→2E:Underground Lake 在 1E 可能出現在頂樓(以勘誤修正),2E 改印為僅限地下室;2E 的部分劇本文字補上了 1E 缺漏的提示(如 Frankenstein's Legacy 告知叛徒英雄會用火) — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- 2E:2010-10-05 發行 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill)
- Widow's Walk(2E 擴充):2016-10-14 發行;新增 20 張房間板塊(含屋頂層 roof)、30 張卡、50 個劇本;設計為 Mike Selinker、Elisa Teague、Liz Spain,並有 Pendleton Ward、Max Temkin 等客座作者 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill)
- Widow's Walk 新機制:標「Upper」的板塊也可放在屋頂;dumbwaiter(升降送菜口)符號的房間可多花 1 移動到上/下一層的 landing;提供 2 人變體(每人操控 2 名角色,隱藏叛徒劇本不適用);與 3E 不相容 — [What's Eric Playing?](https://whatsericplaying.com/2016/11/27/betrayal-at-house-on-the-hill-widows-walk/)
- Widow's Walk 評價:優點是 50 個新劇本、機動性提升、語調更偏喜劇恐怖;缺點是新卡與新板塊偏少、沒有更新基本規則書反而增加勘誤、部分劇本繁瑣且雙方文字不一致;該評論給 8.75/10 — [What's Eric Playing?](https://whatsericplaying.com/2016/11/27/betrayal-at-house-on-the-hill-widows-walk/)
- Widow's Walk 批評:許多擴充劇本只是給叛徒加強數值,新設計不多 — [hyphz / Thoughtful Gamer(搜尋摘要)](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- Betrayal at Baldur's Gate:2017-10-06 發行,D&D 主題;haunt roll 改為「骰數=Omen 數、6+ 觸發」 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill);[Tabletop Gaming](https://www.tabletopgaming.co.uk/reviews/betrayal-at-baldurs-gate-review)
- Betrayal Legacy:2018-11-09 發行,Rob Daviau 主設計;序章+13 章、跨數十年(Daviau 稱跨四個世紀、講述房子的起源)的戰役 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill);[Tabletop Gaming 新聞](https://tabletopgaming.co.uk/News/betrayal-at-house-on-the-hill-was-almost-a-stephen-king-board-game)
- Legacy 的改動:房子分為多個 region 並加入屋外區域,Item 與 Event 卡背對應區域;前幾局為教學,依序引入 Item→Omen→Haunt 與額外板塊;物品可成為綁定家族的傳家寶(heirloom)並給予加成;卡片會被銷毀或新增;有 2–3 章為純 legacy 劇情章 — [Nerdist](https://nerdist.com/article/build-your-own-house-on-the-hill-with-betrayal-legacy/);[Shut Up & Sit Down 遊戲頁](https://www.shutupandsitdown.com/games/betrayal-legacy)
- Legacy 的設計立場:Daviau 說團隊在原機制上「傾向保持原樣」,以釐清與整理規則為主 — [Nerdist](https://nerdist.com/article/build-your-own-house-on-the-hill-with-betrayal-legacy/)
- Betrayal at Mystery Mansion(Scooby-Doo):2020-07-24 發行;25 個劇本、25–50 分鐘、5 名角色;玩家可自願當叛徒;劇本卡系統首見於此 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill);[GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/)
- 3E:2022-03-01 公布,歐洲 2022-04-01、全球 2022-08-01 發行;簡化流程、更新作祟機制、附 6 個未上色模型 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill)
- 3E 相對 2E 的具體改動:(1) 以劇本卡取代隨機的 Haunt Matrix;(2) haunt roll 改為每張 Omen 一顆骰、5+ 觸發;(3) 放置新板塊後回合自動結束;(4) 除非劇本允許,否則不能偷物品;(5) 行動為公開資訊;(6) 雙方先朗讀導言再分開;(7) 死者留在板塊上可被搜刮;(8) 統一新術語 — [TheGamer](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- 3E 評價:GamesRadar 稱其為對經典的出色更新,認為其 QoL 改進是必要的 — [GamesRadar 3E 評論](https://gamesradar.com/betrayal-at-house-on-the-hill-3rd-edition-review)
- Betrayal: Deck of Lost Souls:獨立的塔羅風格隱藏身分卡牌遊戲,售價 US$19.99;發行時間為 2024 年(GamesRadar 報導預定 2024 年 3 月,另一零售列表標 2024-04-15),非 2023 — [GamesRadar](https://www.gamesradar.com/my-favorite-horror-board-game-is-getting-a-gorgeous-card-game-spin-off);[Barnes & Noble 列表](https://www.barnesandnoble.com/w/betrayal-deck-of-lost-souls-by-bruce-glassco-hasbro-inc/1146365823)

### Inferences
- 「劇本卡先選主題」與「教學式分段引入 Item→Omen→Haunt」(Legacy)兩者都是在處理同一痛點:新玩家在作祟瞬間被大量新規則淹沒。數位遊戲可把這件事做得更徹底(由系統執行隱藏規則)。
- 3E 把「偷竊」設為預設禁止、把「行動公開」寫明,顯示 2E 最大的桌邊摩擦來自隱藏資訊下的合法性爭議,而非劇本創意本身。

### Gaps
- GamesRadar 的 3E vs 2E 比較文內容抓取失敗(僅得標題),未能引用其細節。
- 是否有 2025–2026 年的新版本或新衍生作(例如新擴充或數位版)未搜尋到;Wikipedia 頁面未列任何電玩改編。
- Deck of Lost Souls 的具體規則與評價未深入調查。
- 繁體中文版(山中小屋)各版本的出版商與發行年未取得可靠來源。

---

## 4. 進階玩家策略

### Takeaway
作祟前沒有主導策略(因為勝利條件未知),老手的共識是「盡量多開圖、分散但不孤立、善用能力房與物品、把 Omen 當成可管理的計時器」;作祟後英雄的關鍵是快速分工並保護關鍵角色,叛徒的關鍵是高 Speed、用怪物堵路、資源不要囤。可引用的高品質策略來源偏少,以下已標示來源品質。

### Cited Findings
- 作祟前不存在明確最佳策略,因為遊戲複雜且作祟才決定每人的勝利條件;愛好者因此批評其「不具競技性」 — [Cornell INFO 2040 課程部落格](https://blogs.cornell.edu/info2040/?p=18260)
- 作祟後若為一名叛徒,玩家網路分成兩個內部友好、彼此敵對的群體,屬「穩定結構」,策略較清晰;若全員互為敵人(大亂鬥)則結構不穩、局勢容易失控 — [Cornell INFO 2040](https://blogs.cornell.edu/info2040/?p=18260)
- Omen 管理:haunt roll 起初風險很低,到第 4–5 張 Omen 後才變得很可能觸發 — [TheGamer(搜尋摘要)](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/);2E 的精確機率見第 2 節 — [Quantifying Strategy](https://www.quantifyingstrategy.com/2020/11/the-haunt-roll-in-betrayal-games.html)
- 作祟前盡量多探索房子,通常會讓叛徒更難獲勝 — [TheGamer(搜尋摘要)](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- 許多劇本要求在固定房間擲骰(Research Lab、Library、Pentagram Chamber、Crypt、Chapel、Organ Room、Furnace Room),所以這些房間是否已被翻出、在哪裡,直接影響英雄勝率 — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- 部分劇本結果高度取決於特定物品/Omen(如 Ring、Holy Symbol、Book)落在誰手上 — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- 劇本常依能力值指定叛徒(例如 Might 最高者、Knowledge 最高者),因此堆高某項能力會提高成為叛徒的機率 — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/);[TheGamer(搜尋摘要)](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- 探索者建議:分散但不要魯莽;在 Omen 與準備之間取得平衡;避免傷害集中在同一人 — [officialgamerules.org(品質普通)](https://officialgamerules.org/game-rules/betrayal-at-the-house-on-the-hill/)
- 作祟前就進入瀕死狀態的角色,到作祟時「完全沒用」——即探索階段的能力損失會直接轉化為作祟階段的劣勢 — [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/)
- 位置:Mystic Elevator 對雙方都有用,進電梯有很高機會甩開追擊的怪物;Catacombs 對英雄是險地 — [TheGamer(搜尋摘要)](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- 英雄:合作擬定策略、必要時交換物品、彼此分開以分散叛徒資源;多數劇本需至少一名倖存者才能贏 — [TheGamer](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- 英雄:盡快辨識目標、分配角色、保護關鍵玩家 — [officialgamerules.org](https://officialgamerules.org/game-rules/betrayal-at-the-house-on-the-hill/)
- 叛徒:不要囤積物品與資源;能殺就殺;高 Speed 很重要 — [TheGamer](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- 叛徒:控制資訊、拖延英雄目標、用怪物堵路而不只是打架 — [officialgamerules.org](https://officialgamerules.org/game-rules/betrayal-at-the-house-on-the-hill/)
- 規則層面可利用的叛徒優勢(2E):可無視非傷害性房間效果與屏障、可拒絕事件、怪物被打只會暈眩一回合 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 規則濫用:Wired 的 2E 評論指出部分規則可被利用到破壞遊戲的程度 — [Wikipedia(引 Wired)](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill)

### Inferences
- 由 2E 機率表可推:前 3 張 Omen 幾乎是「免費」的(累計觸發機率 <5%),所以老手前期會積極抽 Omen(Omen 本身通常是強力物品/同伴);真正的「要不要再開一扇 Omen 門」的決策集中在第 4–7 張。3E 把這個決策窗壓縮到第 3–5 張。
- 「分散 vs 集中」的張力:分散能最大化開圖與拿資源,但作祟瞬間若叛徒/怪物生成在落單者旁邊就很危險;又因為不知道誰是叛徒,「把最強的物品交給誰」本身就是賭注。對純合作遊戲而言,這層「可能資敵」的張力會消失,需要另找替代(例如物品會吸引怪物、或資源分配影響之後的 Boss 目標)。
- 因為固定房間常是劇本目標地點,「記得哪個房間在哪、怎麼走最快」(地圖記憶)在作祟後變成實質技能——這是探索階段對後段最確實的延續價值。
- 地下室是高風險高報酬區:板塊多、出口少、多個事件會把人丟下去;老手在作祟機率升高時會避免讓多人同時困在地下室。

### Gaps
- BGG 策略論壇與 Reddit 的具體討論串未能抓取(BGG 需授權、搜尋未回傳 Reddit 結果),因此「先衝能力房」「刻意延後/加速作祟」等常見社群建議**缺乏可引用來源**;上列探索優先順序多來自一般性攻略站而非資深玩家社群。
- 「各角色起始能力與最佳角色選擇」未找到可靠資料。
- 搜尋結果中的 presentationbuilder.internationaltrucks.com 系列頁面為垃圾內容農場,已排除不引用。

---

## 5. 設計分析與批評:評分、評論、設計者說法

### Takeaway
業界與玩家對它的評價高度一致且兩極:「概念極佳、故事生成力強、每局不同」對上「極度隨機、探索階段漫無目的、劇本平衡與文字品質參差、規則歧義迫使雙方洩密」。BGG 均分約 7.0–7.3、複雜度約 2.4/5,屬於「人人知道缺點但仍長銷」的體驗型遊戲。

### Cited Findings

**評分(皆為第三方轉載的 BGG 數據,非直接取自 BGG)**
- 2004/2E 基本版:BGG 約 7.0/10(約 5 萬筆評分),總排名約 #779–#785 — [Board Game Bliss 商品頁](https://www.boardgamebliss.com/products/betrayal-at-house-on-the-hill?variant=595711957);[Board and Brewed](https://www.boardandbrewed.ie/shop/betrayal-at-house-on-the-hill)
- 3E:BGG 均分 7.3、約 4.5K 評分、總排名約 #1,301 — [BGG 3E 頁(搜尋摘要)](https://boardgamegeek.com/boardgame/358504/betrayal-at-house-on-the-hill-3rd-edition);另一鏡像列 Geek Rating 6.5、3,562 筆、#1338、複雜度 2.42/5 — [BoardGameMatcher](https://boardgamematcher.com/game/betrayal-at-house-on-the-hill-3rd-edition)
- Widow's Walk:BGG 7.4 — [BGG Widow's Walk 頁(搜尋摘要)](https://boardgamegeek.com/boardgame/198452/betrayal-at-house-on-the-hill-widows-walk)
- 豆瓣 3E 頁(99 則短評):5 星 40.1%、4 星 42.1%、3 星 15.2%、2 星 2.5%、1 星 0% — [豆瓣](https://www.douban.com/game/24527416/)

**受喜愛的原因**
- 「每次玩都不一樣的恐怖主題桌遊」(David M. Ewalt);「角色扮演的敘事興奮感可以被裝進一個盒子裡」(Andrew Zimmerman Jones) — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill)
- 房子隨探索而建,每局展開不同;板塊主題細節豐富;隨 Omen 累積張力上升;合作轉對抗的轉折讓玩家保持投入 — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/)
- 即使是負評者也承認:概念極佳、有多個劇本、部分事件爆笑或有創意、偶爾出現強烈的敘事時刻;「每隔一陣子會有既酷又有競爭性的劇本」 — [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/)
- 設計哲學(Glassco):遊戲應該有機地重現類型慣例而非強加於玩家——例如恐怖片裡「大家總是分頭行動」 — [Tabletop Gaming 雜誌訪談(搜尋摘要)](https://pocketmags.com/ca/tabletop-gaming-magazine/issue-seven-decjan-17/articles/44028/-mostly-we-re-looking-for-really-good-ideas-that-make-people-s-eyes-bug-out)
- 語調:Glassco 原意是輕鬆的「B 級片語調」;Hasbro 曾花約 6–9 個月洽談以「Stephen King Presents」名義出版,期間 Daviau 把語調改得較嚴肅,合作告吹後 Selinker 與 Wizards 把它拉回 B 級片風格;Legacy 則重新嘗試較嚴肅的語調 — [Tabletop Gaming](https://tabletopgaming.co.uk/News/betrayal-at-house-on-the-hill-was-almost-a-stephen-king-board-game)
- 台灣玩家(PTT 桌遊板 2019 討論串)多為正面:「耐玩又易上手」、「劇情多、好玩」、「有機會屠殺好友的好桌遊」 — [PTT BoardGame(搜尋摘要)](https://www.ptt.cc/bbs/BoardGame/M.1551426656.A.F47.html)

**公認弱點**
- 探索階段缺乏意義:前半段「名副其實地漫無目的」,各房間的敘事文字「毫無敘事連貫性」 — [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/)
- 探索階段事件太多以致失去衝擊力,每翻一張板塊都是「某件你無法控制的事發生了」;探索累積的張力常得不到回報;原作的底層結構是「消磨時間卻沒有賦予它真正意義」 — [Space-Biff!](https://spacebiff.com/2019/02/21/betrayal-legacy/)
- 平衡:劇本常「極度不平衡,或高度取決於叛徒的能力值」 — [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/);「每一個好劇本,就有兩個寫得差、壞掉、或太依賴先前發生了什麼的劇本」 — [Space-Biff!](https://spacebiff.com/2019/02/21/betrayal-legacy/);GamesRadar 的 2E 評論也承認部分劇本不平衡但多數到位 — [GamesRadar 2E 評論](https://gamesradar.com/betrayal-at-house-on-the-hill-2nd-edition-review)
- 具體壞例(2E):某劇本叛徒為 Might 最高者,3–4 人局時會立刻死亡,且 9 回合倒數對英雄隱藏;Here There Be Dragons 的龍 HP=玩家人數,運氣好可一擊秒殺;Floating Eye 的叛徒「乾脆逃跑就好」;Frog Leg Stew 的女巫傳送可造成僵局;部分劇本(Fleshwalkers、Zombie Lord)獎勵玩家自殺加入勝方 — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- 規則歧義:兩本作祟書「太模糊、寫得太差」,導致團體停下來吵規則 — [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/);歧義同時影響叛徒與英雄,有時被迫揭露秘密資訊才能判定合法行動 — [TLDR Game Series](https://www.tldrgameseries.com/blog/2017/10/6/betrayal-at-house-on-the-hill);分開的書可能讓任一方被從沒看過的規則突襲 — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- 隨機性:「極度隨機」,能力成長「幾乎完全隨機」 — [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/)
- 隨機地圖造成困局:抽牌規則可能洗掉地下室樓梯而把玩家困住 — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- 配件:能力值滑動夾被稱為「史上最糟的遊戲配件」(鬆脫) — [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/);Widow's Walk 的評論同樣提到夾子鬆 — [What's Eric Playing?](https://whatsericplaying.com/2016/11/27/betrayal-at-house-on-the-hill-widows-walk/)
- 上手門檻:Wirecutter 認為「對新手太複雜」 — [Wikipedia](https://en.wikipedia.org/wiki/Betrayal_at_House_on_the_Hill)
- The Thoughtful Gamer 給 5.5/10,稱以任何冷靜角度看它都是「一款糟糕的遊戲」,但適合深夜配酒 — [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/)
- 豆瓣負評例:「開局沒多久就抽到 boss 副本」(過早作祟)、「get 不到美式的樂趣」 — [豆瓣](https://www.douban.com/game/24527416/)

**Legacy 的評價**
- Space-Biff!:Legacy 的 Betrayal 核心「缺陷被舒緩但未被治癒」,探索仍高度隨機(怪事發生在你周圍、你身上,卻不覺得是自己掙來的),仍有叛徒「無力地亂揮」的失衡劇本;但持久性元素(規則跨局改變、卡片被銷毀或新增、角色命運代代相傳)是作者玩過「最有趣的」之一,整體像是 Betrayal「本來就該有的樣子」 — [Space-Biff!](https://spacebiff.com/2019/02/21/betrayal-legacy/)
- Shut Up & Sit Down(Jon Bolding 客座評論):Legacy 是更平順、機制更統一的版本,規則排版與格式大幅改善,並加入屋外等新特色 — [SU&SD Review: Betrayal Legacy(搜尋摘要)](https://www.shutupandsitdown.com/?p=3296)
- Daviau:在桌遊中做恐怖很難,故事有時在前景、有時只是背景威脅,取得平衡很困難 — [Tabletop Gaming 專題(搜尋摘要)](https://tabletopgaming.co.uk/features/running-from-ghosts-the-mechanics-of-a-haunting)
- Wired 報導:Daviau 在玩家自主性與過度預定的結果之間權衡,並參考經典恐怖故事的敘事結構 — [Wired(搜尋摘要,鏡像站)](https://wirednews.pages.dev/story/board-game-design-betrayal-legacy-rob-daviau)

### Inferences
- 喜愛與批評指向同一個設計選擇:**把「遊戲規則本身」當成隱藏資訊**。它產生了無可取代的驚喜(「原來今晚是這種片」),也必然產生平衡不可測試(50 個劇本 × 任意地圖 × 任意角色狀態)與規則歧義(沒有共同裁判)。數位化可以消除後者(電腦當裁判),但前者的平衡成本依然存在。
- 「探索階段沒有 stakes」的精確診斷是:玩家不會死(能力有底線)、沒有已知目標、資源取得是抽牌而非選擇。張力完全外包給「Omen 計時器」與「之後可能用得上」。這也是為何後續版本一律縮短此階段而非加深它。
- 過早作祟(2E 理論上第 1 張 Omen 就可能)與過晚作祟都是負面體驗的來源,所有續作的 haunt roll 改動都在處理分布尾端——對應 Daviau「磨掉鐘形曲線兩端」的說法。

### Gaps
- Shut Up & Sit Down 對**原版**山中小屋並無找到正式評論全文(其 Legacy 評論全文也只取得摘要);Dicebreaker 與 Polygon 的評論/專題本次未取得可引用內容(Dicebreaker 網站已停止營運的狀況亦未查證)。
- Tabletop Gaming 的設計專題〈Running from ghosts: the mechanics of a haunting〉頁面現已無法取得原文(抓取到的是不相關內容),Glassco 與 Daviau 的引述僅來自搜尋摘要,引用時請保守。
- Bruce Glassco 的播客訪談(Ninja vs. Pirates、WashingCon)未取得逐字內容。
- BGG 的確切即時數據(評分人數、排名、weight、最佳人數投票)未能直接取得;Betrayal Legacy 的 BGG 評分未取得。
- 「玩家淘汰(player elimination)」在所讀評論中沒有被直接點名批評,只有「作祟前已瀕死的角色形同無用」的相關描述;此弱點的嚴重度缺乏直接來源。
- 巴哈姆特、桌遊愛樂事等台灣來源未取得可讀內容(PTT 回 403),台灣玩家觀點僅有搜尋摘要層級。

---

## 6. 哪些板塊/房間探索機制最適合移植到合作牌組構築遊戲

### Takeaway
最值得借用的是四件事:(1)「開門=抽板塊+抽卡」的單一 push-your-luck 動作;(2) 少量但有地形意義的常駐房間效果(屏障、單向通道、能力房、傷害房);(3) 以公開、機率遞增的計時器觸發的階段轉換,且轉換後舊地圖成為戰場;(4) 開局先選主題的劇本卡。最不該照搬的是:無 stakes 的漫遊、純抽牌式成長、以及規則本身隱藏所帶來的失衡與歧義。本節多為研究者依前述證據所做的推論。

### Cited Findings(可移植機制的事實依據)
- 開門即結束回合(3E)使每次探索成為一次完整的回合投資,並縮短等待 — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/)
- Omen 同時是強力資源與計時器:抽 Omen 才會做 haunt roll,且機率隨 Omen 總數遞增;老手可依機率表管理風險 — [Quantifying Strategy](https://www.quantifyingstrategy.com/2020/11/the-haunt-roll-in-betrayal-games.html)
- 後續版本以「骰數=Omen 數、固定門檻、最後一張必觸發」消除過早與過晚的階段轉換 — [Quantifying Strategy](https://www.quantifyingstrategy.com/2020/11/the-haunt-roll-in-betrayal-games.html);[GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/)
- 劇本目標常指向已翻出的特定房間(Library、Chapel、Pentagram Chamber、Crypt、Furnace Room 等),使探索期的地圖成為作祟期的關卡 — [hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)
- 3E 劇本以「板塊屬性」(如「具有 Knowledge 的板塊」)而非單一房名指定目標地點,降低「關鍵房沒被翻出」的風險 — [3E Secrets of Survival(Scribd 摘錄,搜尋摘要)](https://www.scribd.com/document/799197899/F4541-en-us-betrayal-at-house-on-the-hill-third-edition-secrets-of-survival-book)
- 屏障房每回合只能嘗試一次檢定、失敗可退回、怪物無視——把地圖切成「玩家難走、敵人好走」的不對稱地形 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 單向/隨機移動房(Coal Chute、Collapsed Room、Mystic Elevator)提供逃脫與捷徑,也可能拆散隊伍 — [UltraBoardGames](https://www.ultraboardgames.com/betrayal-at-house-on-the-hill/game-rules.php)
- 3E 的 No Traitor 類型證明該框架可作純合作作祟 — [TheGamer](https://www.thegamer.com/betrayal-at-house-on-the-hill-complete-guide-how-to-play/)
- 劇本卡讓玩家開局共選主題並限定可能劇本 — [GeekDad](https://geekdad.com/2022/05/who-will-be-the-traitor-in-betrayal-at-house-on-the-hill-3rd-edition/)
- Legacy 的分段教學(Item→Omen→Haunt 逐步引入)與分區牌庫(卡背對應區域) — [Nerdist](https://nerdist.com/article/build-your-own-house-on-the-hill-with-betrayal-legacy/)
- Widow's Walk 的 2 人變體需每人操控 2 名角色,說明原系統在 2 人時地圖覆蓋率與張力不足 — [What's Eric Playing?](https://whatsericplaying.com/2016/11/27/betrayal-at-house-on-the-hill-widows-walk/)
- 反面教材:事件過多而失去衝擊、能力成長全憑隨機、作祟前受傷到形同無用、地下室困死、劇本依賴特定物品位置 — [Space-Biff!](https://spacebiff.com/2019/02/21/betrayal-legacy/);[The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/);[hyphz](https://writeups.letsyouandhimfight.com/hyphz/betrayal-at-house-on-the-hill/)

### Inferences(設計建議,皆為推論)

**建議借用**
1. **開門的 push-your-luck**:保留「一個動作同時揭露空間(板塊)與內容(卡/遭遇)」。在牌組構築框架下,板塊符號可對應 Slay the Spire 的節點類型(戰鬥/事件/寶物/休息/商人),但差別在於玩家**先承諾開門才知道類型**——可用「門上的部分提示」(如樓層、門的外觀)提供不完全資訊,避免 Betrayal「完全不可控」的批評。
2. **公開的遞增計時器**:採 3E 式「每個 Omen 加一顆骰、門檻固定、有硬上限」而非 2E 式,讓 2–3 人能看著機率做決定(3E 推導值:第 3 張約 15%、第 4 張約 38%、第 5 張約 61%)。Omen 本身應是強力卡/遺物,形成「想要它但它會推進災難」的張力。
3. **階段轉換後地圖=戰場**:探索期翻出的房間與其效果在作祟/Boss 階段繼續生效,並讓目標指向「具某屬性的房間」而非單一房間。這是 Betrayal 中探索對後段唯一確實的延續價值(地圖記憶、路線規劃),也是純節點地圖的 Slay the Spire 所沒有的。
4. **少量高辨識度的房間能力**:屏障(檢定才能穿越)、單向通道、一次性能力提升、停留即受傷、隨機電梯。數量不必多,但每個都改變路線決策。在卡牌戰鬥中可轉化為「在此房間戰鬥時的場地規則」。
5. **樓層=風險分層**:地下室板塊多、出口少的結構可直接轉成「越深越肥但越難撤退」的區域設計;關鍵是保證出口存在(見下)。
6. **劇本卡/主題預選**:開局選劇本卡,限定 Boss/作祟池與事件調性,讓牌組構築有方向(Betrayal 的 Cornell 分析指出「不知勝利條件→無策略」正是其探索階段的病根)。
7. **No Traitor 型作祟作為主幹**,把「叛徒」的戲劇性改由屋子/AI 導演承擔;若想保留背叛感,可參考隱藏叛徒類型做成偶發的「被附身」暫時狀態,而非永久 PvP。

**建議避免或改造**
1. **無 stakes 的探索**:Betrayal 探索期不會死、沒目標。牌組構築遊戲應讓探索期的戰鬥/事件有真實損耗(HP、詛咒牌),並讓玩家知道(至少部分知道)終局目標。
2. **純抽牌式成長**:把「抽到什麼算什麼」改成「三選一」之類的牌組構築標準做法;保留事件的隨機敘事,但降低其對數值的支配。
3. **地圖死局**:需加保底規則(例如牌堆剩餘出口保證、或可花資源開鑿通道),避免「樓梯被洗掉」式困局。
4. **事件疲乏**:Betrayal 2E 的 80 張卡中 45 張是 Event,評論認為過多而稀釋了衝擊;應降低事件密度、提高每個事件的決策含量。
5. **隱藏規則的平衡成本**:50 個不對稱劇本幾乎不可能全數平衡;小團隊應做少量(例如 5–8 個)高品質作祟,並以數位裁判消除歧義。
6. **2–3 人的覆蓋率問題**:原作設計給 3–6 人,人少時翻圖慢、Omen 累積慢;需按人數縮放板塊池、每回合行動數或計時器門檻。
7. **瀕死進入後段**:Betrayal 中探索期被削弱的角色在作祟期形同無用;合作遊戲應在階段轉換時提供部分恢復或補償機制,避免滾雪球式的負面體驗。

### Gaps
- 沒有找到直接討論「Betrayal 式板塊探索 × 牌組構築」的設計文章或既有遊戲的事後檢討;本節建議屬研究者推論,未經來源驗證。
- 數位版先例(如其他把板塊探索與卡牌戰鬥結合的電玩)不在本次調查範圍。
- 2–3 人時 Betrayal 探索節奏的實測數據(平均翻出幾張板塊、作祟前回合數)未找到。
