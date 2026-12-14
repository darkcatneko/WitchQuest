# 殺戮尖塔（Slay the Spire 1）單人設計：從基本規則到頂尖玩家打法

> 研究說明：本筆記以 2026-12 為基準。Fandom wiki 全站回傳 HTTP 402、Reddit 鏡像與 Jorbs 的 Medium 文章、untapped.gg 的「Jobs」文章均無法抓取，GDC 演講本體（影片／投影片）也未能直接讀到。因此「有來源」的條目主要來自 wiki.gg、Wikipedia、Game Developer（原 Gamasutra）訪談、ForgottenArbiter 的分析文、TheGamer、LessWrong（Zvi）、GamesRadar 與 Steam 討論串。凡是我只能憑既有知識補充、未在本次研究中查證的內容，一律放在各節「Gaps」並標明「未查證」，報告撰寫者引用時請保留這個標記。

## 1. 基本規則（能量、抽牌、格擋、意圖、卡牌類型、獎勵、角色）

### Takeaway
規則核心極小：每回合 3 能量、抽 5 張、未打出的牌回合結束棄掉、敵人公開下一步意圖；所有複雜度都由卡牌與遺物逐步疊加。戰鬥後「三選一（可跳過）」的卡牌獎勵與稀有度保底機制，構成高頻率、低單次成本的構築決策。

### Cited Findings
- 每回合玩家抽一手牌並有 3 點能量；未打出的牌在回合結束時棄掉；敵人會顯示其打算採取的行動。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)
- 戰敗即結束該局，從塔底重來；贏得戰鬥通常給金幣與三張卡選一張。遺物（Relic）提供永久增益，藥水（Potion）為一次性消耗品。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)
- 卡牌類型：攻擊（Attack，直接造成傷害）、技能（Skill，格擋／增益／減益等，從不直接造成傷害）、能力（Power，整場戰鬥持續的增益，每張每場只能打一次）、狀態（Status，戰鬥中獲得、戰鬥結束移除，除 Slimed 外不可打出）、詛咒（Curse，除 Pride 外不可打出，持續留在牌組直到被移除）。無色牌（Colorless）不是獨立類型，而是職業中立的牌群，來自商店、事件等。— [wiki.gg Cards](https://slaythespire.wiki.gg/wiki/Cards)
- 稀有度：Basic（起始牌）、Common、Uncommon、Rare、Special。— [wiki.gg Cards](https://slaythespire.wiki.gg/wiki/Cards)
- 卡牌獎勵基礎機率（未計偏移）：一般戰鬥 Rare 3%／Uncommon 37%／Common 60%；菁英戰 10%／40%／50%；商店 9%／37%／54%。— [wiki.gg Cards](https://slaythespire.wiki.gg/wiki/Cards)
- 稀有牌保底（pity offset）：Rare 機率從「表列值 −5%」起算，每擲出一張 Common 就 +1%，擲出 Rare 後重置回 −5%。只有卡牌獎勵會影響此偏移（商店不影響但受其影響）。Act 1–3 的第 1 層通常不會出 Rare。— [wiki.gg Cards](https://slaythespire.wiki.gg/wiki/Cards)
- Boss 戰（Act 1、2）獎勵：95–105 金、三張 Rare 卡選一、有時掉藥水；下一層有寶箱提供三個 Boss 遺物選一。Act 3、4 的 Boss 不給獎勵。— [wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- 一般怪獎勵：10–20 金、三選一卡牌、有時藥水。菁英獎勵：必掉一個遺物、25–35 金、三選一卡牌。— [wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- 商店販售：5 張職業卡、2 張無色卡、3 個遺物、3 瓶藥水，以及每間商店限一次的移除卡牌服務。— [wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- 休息處（Rest Site）預設二選一：休息（回復最大 HP 的 30%，無條件捨去）或鍛造（Smith，升級一張牌）。— [wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- 起始牌組：鐵甲戰士（Ironclad）10 張＝5 Strike、4 Defend、Bash；靜默獵手（Silent）12 張＝5 Strike、5 Defend、Neutralize、Survivor；故障機器人（Defect）10 張＝4 Strike、4 Defend、Zap、Dualcast；觀者（Watcher）10 張＝4 Strike、4 Defend、Eruption、Vigilance。— [wiki.gg Cards](https://slaythespire.wiki.gg/wiki/Cards)
- 角色起始數值（次級來源彙整，搜尋摘要層級）：Ironclad 80 HP，起始遺物 Burning Blood（戰鬥後回 6 HP）；Silent 70 HP，Ring of the Snake（每場戰鬥開始多抽 2 張）；Defect 75 HP，Cracked Core（戰鬥開始生成 1 顆 Lightning 球）；Watcher 72 HP，Pure Water（戰鬥開始獲得 1 張 Miracle）。Watcher 的 72 HP 僅見於單一來源。— [Twinfinite](https://twinfinite.net/2023/02/all-characters-in-slay-the-spire-explained/)；[High Ground Gaming](https://www.highgroundgaming.com/slay-the-spire-character-guide/)
- 四個角色各有不同起始生命、專屬起始遺物、金幣與起始牌組；第四個角色（Watcher）於 2020 年 1 月免費加入。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)
- 評論者 Zvi 認為「每回合抽 5 張、3 能量」讓規則保持很小，複雜度透過卡牌與遺物逐步加入。— [LessWrong: Review: Slay the Spire](https://www.lesswrong.com/posts/MEimkSwwuRgiPaZaY/review-slay-the-spire)

### Inferences
- 由保底機制可知，設計者刻意保證「長期一定看得到 Rare」，同時讓單次獎勵仍以 Common 為主——獎勵的興奮點被平滑分配，而不是純隨機。
- Silent 起始 12 張但起始遺物補 2 抽，顯示各角色的起始「牌組密度」被當作平衡旋鈕。
- 菁英的 Rare 機率是一般戰的 3 倍多且必掉遺物，這是「主動承擔風險」的明確報酬訊號，對應第 3 節的菁英路線策略。

### Gaps
- 未查證（背景知識）：格擋（Block）在玩家下個回合開始時歸零（例外：Barricade、Calipers 保留 15 以外）；卡牌升級每張限一次（Searing Blow 例外）；商店移除費用起始 75 金、每次 +25；一般戰藥水掉落基礎 40% 並隨未掉落遞增；藥水欄預設 3 格（A11 起 2 格）。這些數字本次未能在可抓取的頁面上確認。
- 未查證（背景知識）四角色招牌機制：Ironclad＝力量（Strength）堆疊、消耗（Exhaust）協同、自傷換收益；Silent＝中毒（Poison）、小刀（Shiv）、棄牌（Discard）協同、大量抽牌與 Weak；Defect＝充能球（Orb：Lightning／Frost／Dark／Plasma）的被動與激發（Evoke）、集中（Focus）提升球效果、球欄位數；Watcher＝姿態（Stance：Wrath 造成與承受傷害皆 2 倍、Calm 離開時 +2 能量、Divinity 3 倍傷害並 +3 能量）、預見（Scry）、保留（Retain）、Mantra。可抓取的來源只確認了「Defect 生成元素球」「Watcher 以姿態控制能量與傷害」的概述層級（[Twinfinite](https://twinfinite.net/2023/02/all-characters-in-slay-the-spire-explained/)）。
- 每個角色的卡池張數（印象為各 75 張）、Boss 卡牌獎勵是否 100% Rare（wiki.gg Map Locations 寫「3 張 Rare 選一」，Cards 頁未列機率）、各 Act 獎勵牌已升級機率，均未取得可引用數字。
- 「為什麼能量是 3」：未找到開發者的直接說明。

## 2. 單局結構（三幕＋第四幕、地圖節點、Neow、進階 Ascension 1–20）

### Takeaway
一局是三幕、每幕 15 層可選路線加 Boss，地圖在出發時就完整可見，固定位置的寶箱層與 Boss 前休息處提供節奏錨點；Ascension 20 級是「一次只加一條規則」的累加式難度階梯，讓同一套內容支撐上千小時。

### Cited Findings
- 地圖節點共 7 種：怪物（Monster）、菁英（Elite）、休息處（Rest Site）、未知（?）、寶箱房（Treasure）、商人（Merchant）、Boss。— [wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- 每幕 17 層（含 Boss 層與 Boss 寶箱層）；每層最多 6 個節點；除最低與最高層外，每個房間有 1–3 條進入路徑與 1–3 條離開路徑；地圖由出發時固定的種子生成。— [wiki.gg Map Generation](https://slaythespire.wiki.gg/wiki/Map_Generation)
- Act 1 固定層：第 1 層全為簡單池一般戰；第 9 層全為寶箱房；第 15 層全為休息處；第 16 層為 Boss；第 17 層只有 Boss 寶箱（地圖上不顯示）。Act 3 沒有 Boss 寶箱，第 51 層是通往 Act 4 的封印之門。— [wiki.gg Map Generation](https://slaythespire.wiki.gg/wiki/Map_Generation)（該頁標示為建置中，Act 2／3 的層號敘述有歧義）
- 非固定房間的類型機率：一般戰 53%、菁英 8%、休息處 12%、商人 5%、未知 22%。Ascension 1 起菁英出現率約 +60%。— [wiki.gg Map Generation](https://slaythespire.wiki.gg/wiki/Map_Generation)
- 未知（?）房在進入時才決定是事件、怪物、商店或寶箱；某結果沒出現時其機率上升，出現後重置，跨幕全部重置。— [wiki.gg Map Generation](https://slaythespire.wiki.gg/wiki/Map_Generation)；[wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- 怪物有簡單池與困難池：Act 1 前三場、Act 2／3 前兩場來自簡單池，其餘來自困難池。— [wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- 同一菁英在一幕內可重複出現，但不會連續兩次。— [wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- 無論走哪條路，Boss 前一定有休息處；Act 1–3 各有 3 種可能的 Boss；Act 4 只有腐化之心（Corrupt Heart），且休息處在該幕第一間，Boss 前改為一場特殊菁英戰。— [wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- Act 4 為可選內容，需收集三把鑰匙解鎖，通往最終 Boss「尖塔之心」。未集齊鑰匙擊敗 Act 3 Boss 也算通關。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)；[wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- Neow 的祝福：若上一局沒打到 Act 1 Boss，只給 2 個固定選項（最大 HP +8/6/7/7，或 Neow's Lament：接下來三場戰鬥敵人只有 1 HP）。若有打到，給 4 個選項，各來自一類：(1) 卡牌類小獎勵（移除／轉化／升級一張牌、三選一職業卡、選一張 Uncommon 無色卡、隨機 Rare 卡）；(2) 小獎勵（最大 HP、Neow's Lament、隨機 Common 遺物、100 金、3 瓶隨機藥水）；(3) 代價＋大獎勵（代價：失去最大 HP、受傷、獲得詛咒、失去全部金幣；獎勵：移除 2 張、轉化 2 張、250 金、選一張 Rare、選一張 Rare 無色、隨機 Rare 遺物、最大 HP +16/12/14/14）；(4) 把起始遺物換成隨機 Boss 遺物。— [wiki.gg Neow](https://slaythespire.wiki.gg/wiki/Neow)
- Ascension 解鎖：以某角色擊敗任一 Act 3 Boss 即解鎖該角色的 Ascension；在某級擊敗 Act 3 Boss 解鎖下一級；不需要打心臟；各角色進度獨立；上限 20；效果累加。— [wiki.gg Ascension](https://slaythespire.wiki.gg/wiki/Ascension)
- Ascension 各級（累加）— [wiki.gg Ascension](https://slaythespire.wiki.gg/wiki/Ascension)：
  - A1 菁英更常出現（約 +60%）
  - A2 一般敵人傷害提高
  - A3 菁英傷害提高
  - A4 Boss 傷害提高
  - A5 Boss 戰後只回復「已損失 HP 的 75%」而非 100%
  - A6 開局損失 10% 最大 HP
  - A7 一般敵人更耐打（HP 更高，有時格擋更多）
  - A8 菁英更耐打
  - A9 Boss 更耐打
  - A10 開局牌組加入詛咒 Ascender's Bane
  - A11 開局少一格藥水欄
  - A12 Act 2、Act 3 的已升級獎勵牌出現率減半
  - A13 Boss 掉落金幣 −25%
  - A14 最大 HP 降低（Ironclad −5，其餘三角 −4）
  - A15 事件結果更不利
  - A16 商店全部 +10% 價格
  - A17 一般敵人行動模式與能力更具挑戰
  - A18 菁英行動模式與能力更具挑戰
  - A19 Boss 行動模式與能力更具挑戰
  - A20 Act 3 結尾連打兩隻 Boss
- 另有每日挑戰（固定種子）與自訂模式（修飾詞）。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)
- 路線地圖的靈感來自 FTL: Faster Than Light；開發者稱在地圖上選路「為遊戲增添額外的風險／報酬與規劃元素」。— [Game Developer: Road to the IGF](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)；[Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)

### Inferences
- 53/8/12/5/22 的房間配比代表「戰鬥約佔一半以上」，非戰鬥節點（休息、商店、事件）是穿插的呼吸點；固定的中段寶箱與 Boss 前營火保證每條路都有最低限度的補給，隨機性只作用在「中間怎麼走」。
- Ascension 的 20 級可分成四組重複節奏：數值（A2–4 傷害、A7–9 血量）、資源緊縮（A5、6、11、13、14、16）、牌組污染／品質下降（A10、12、15）、行為升級（A17–19），最後 A20 加一隻 Boss。每級只加一條，玩家每次只需重新適應一個變數——這是可直接借用的難度設計模式。
- Neow 第三類「代價換大獎」在第 0 層就教玩家本作核心語法：用持久資源（HP／金幣／牌組純度）換成長。

### Gaps
- 未查證（背景知識）：菁英與休息處不會出現在每幕前 5 層以下（一般說法是第 6 層起）、同類特殊房不相鄰、三把鑰匙的取得方式（紅鑰＝在營火放棄休息／鍛造去「Recall」；藍鑰＝放棄一個寶箱遺物；綠鑰＝擊敗地圖上標記的燃燒菁英 Burning Elite，該菁英有額外強化）。TheGamer 提到「Blazing Elite」與「Act 1 不要 recall」可旁證鑰匙機制存在（[TheGamer](https://www.thegamer.com/slay-the-spire-a20-tips-help/)），但細節未取得一手來源。
- wiki.gg 的 Map Generation 頁標示建置中，Act 2／3 層號（18–33、35–50 等）敘述混亂；另一個二手來源稱「每幕 15 層＋Boss」，與「17 層」其實是同一件事的不同算法（15 個可選層＋Boss＋寶箱），但我未能以原始碼級來源確認。
- A2–4、A7–9、A17–19 的具體數值（各敵人 HP／傷害／招式差異）未列於 Ascension 總表，需逐隻怪物查頁。
- ? 房各結果的基礎機率未取得。
- Boss 遺物完整清單與「多數給 +1 能量但附帶限制」的結構（未查證的背景知識：如 Cursed Key、Ectoplasm、Philosopher's Stone、Sozu、Velvet Choker、Busted Crown、Coffee Dripper、Fusion Hammer、Runic Dome）未取得來源。

## 3. 高手策略（A20 心臟、連勝玩家如何思考）

### Takeaway
可查證的高手共識是「為眼前的下一個威脅而建牌，而不是追求某個流派」：Act 1 先拿前置傷害並盡量打菁英，Act 2 補 AoE 與應付困難走廊戰，Act 3／雙 Boss／心臟靠成長型（scaling）防禦與輸出。A20 心臟對 Ironclad／Silent／Defect 而言，頂尖玩家的勝率大約在 40–50% 量級，Watcher 則遠高於此。

### Cited Findings
- TerrenceM 在 A20 擊殺心臟的勝率（每角色最近 50 局）：Ironclad 52%、Silent 40%、Defect 46%、Watcher 72%；Lifecoach 的 A20 Watcher 最近 50 局 94%。— [ForgottenArbiter: Is Every Game of Slay the Spire Winnable?](https://forgottenarbiter.github.io/Is-Every-Seed-Winnable)
- 同一作者對「理論最佳打法」勝率的推測（明言為推測）：A20 含心臟至少約 Ironclad 75%、Silent 60%、Defect 65%、Watcher 96%；A20 不含心臟約 83%／73%／75%／97%。— [ForgottenArbiter](https://forgottenarbiter.github.io/Is-Every-Seed-Winnable)
- 該作者用 SeedSearch 工具過濾數十億個種子找「最難開局」（篩選通過率低於五千萬分之一），仍未找到可證明無解的種子；最難的種子 1Z21MCW 仍被 Peebs 打通心臟。計算顯示僅靠起始牌組對 Lagavulin 最多打出 110 傷害，而其 HP 至少 112，所以純起始牌組無法過，需靠額外資源。— [ForgottenArbiter](https://forgottenarbiter.github.io/Is-Every-Seed-Winnable)
- 社群整理的 A20 心臟連勝紀錄（2022-10 Steam 貼文，非官方、未經驗證）：Ironclad—Lifecoach1981 18 連勝；Silent—Xecnar 16；Defect—Jorbs／TerrenceMHS 11；Watcher—Merl61 38；輪替角色（rotating）—Jorbs 16。— [Steam 討論串](https://steamcommunity.com/app/646570/discussions/0/5595184948711282784)
- TheGamer 指出即使非常強的玩家 A20 平均勝率也接近 50%；熟練玩家一局約 1–1.5 小時。— [TheGamer](https://www.thegamer.com/slay-the-spire-a20-tips-help/)
- 「為短期而建」：專注下一個威脅。若該局 Act 1 Boss 是 Hexaghost 就針對它準備，然後再規劃 Act 2 Boss。前期傷害是優先項，因為它能帶你走過大半個 Act 1。例：Ironclad 第 3 層拿 Dark Embrace 對 Gremlin Nob 沒幫助，是差的選擇。不要指望某張特定的牌或遺物出現。— [TheGamer](https://www.thegamer.com/slay-the-spire-a20-tips-help/)
- 菁英：打菁英會耗 HP，但給卡牌、可能改變全局的遺物與藥水。Act 1 至少打兩隻菁英，路線允許就更多。Act 2 的走廊戰更難，時機不對的菁英會直接殺死你，只在牌組撐得住時才打。— [TheGamer](https://www.thegamer.com/slay-the-spire-a20-tips-help/)
- 路線與建牌幾乎同等重要，強牌組也會死於壞路線。Act 1 升級往往比休息重要（尤其對 Hexaghost，因為其傷害隨玩家當前 HP 成長）；Act 2 需要 AoE（例：Defect 的 Electrodynamics、Ironclad 的 Whirlwind），夠強就去打燃燒菁英；Act 3 重點是降低承受傷害（回血如 Reaper，或大量格擋如 Calipers、Talk to the Hand）。— [TheGamer](https://www.thegamer.com/slay-the-spire-a20-tips-help/)
- A20 的 Act 3 雙 Boss 與對策：Time Eater 剋制需要大量出牌的牌組（如 Silent 小刀流）；Awakened One 懲罰 Power 多的牌組；主要解答是 scaling（如 Feel No Pain、Footwork、Corruption、Calipers）。— [TheGamer](https://www.thegamer.com/slay-the-spire-a20-tips-help/)
- 一份 A20H Ironclad 攻略的選路啟發式（搜尋摘要層級）：先找菁英最多的路線；平手時優先「第一隻菁英前有營火與 3 場走廊戰」的路；並留意路線後段是否有商店。— [Scribd: Ironclad Guide A20H](https://www.scribd.com/document/718620806/Ironclad-Guide-A20H)
- Reddit 高進階攻略摘要：調整牌組以應付菁英，並「在不死的前提下」盡量多打菁英，可最大化變強的機會。— [r/slaythespire High Ascension Guide（鏡像，未能全文讀取）](https://lr.in.psf.lt/r/slaythespire/comments/ev8mhx/slay_the_spire_high_ascension_guide)
- 心臟戰的社群經驗：需要前置防禦以應付「每打一張牌就受傷」（Beat of Death）；格擋會先結算；常見準備包括降低敵方力量（Malaise、Disarm）與反傷（Caltrops、Flame Barrier）；多數能打心臟的牌組靠抽牌與能量引擎達到近乎無限回合，小牌組也可行。— [Steam 討論串](https://steamcommunity.com/app/646570/discussions/0/5595184948711282784)
- 無限 combo：開發團隊刻意讓無限 combo 保持「非常稀有」，因為它會讓遊玩變得無聊。— [Game Developer: How Slay the Spire's devs use data](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- Zvi 的策略觀察：事先偵察該幕 Boss 並為它建牌；「走到你能走的最遠處，但不要更遠」；跳過 Boss 遺物有時才是正解。— [LessWrong](https://www.lesswrong.com/posts/MEimkSwwuRgiPaZaY/review-slay-the-spire)
- 關於牌組大小的反例觀點：有評論把 Roguebook（鼓勵牌組變大）與殺戮尖塔對比，稱後者理想牌組可小到約 5 張。— [Hipsters of the Coast](https://www.hipstersofthecoast.com/2022/03/slay-the-spire)（搜尋摘要層級）

### Inferences
- TerrenceM 的 40–52% 與推測最佳值 60–75% 的落差說明：A20H 有相當的不可控變異，高手打法的本質是「風險預算管理」而非追求必勝——每個決定都在以 HP、金幣、牌組純度交換未來強度。
- Lagavulin 的例子（起始牌組最多 110 傷害 vs. 112 HP）顯示敵人數值被校準到「起始牌組剛好打不過」，強迫玩家在前 5 層內解決「傷害不足」這個具體問題。這正是「按問題選牌」而非「按流派選牌」的數值根源。
- 「Act 1 傷害 → Act 2 AoE／格擋 → Act 3 scaling」之所以成立，是因為各幕的敵人被設計成檢驗不同能力（開發者自述：敵人要「以獨特方式挑戰不同策略」，見第 4 節）。若改編作品的敵人只是數值放大，這種「依序解題」的構築節奏就不會出現。
- Watcher 勝率遠高於其他三角（72–94%）表示原作並未把角色間平衡當成必要條件；單人遊戲容許這種差距，但在 2–3 人合作中，角色強度差距會直接變成「誰在 carry」的社交問題，需另行處理。

### Gaps
- 指定的頂尖玩家（Jorbs、Lifecoach、Xecnar、Baalorlord、Merl61）本人的一手論述本次都未能讀到：Jorbs 的 Medium 文章〈Solving the Spire — Better living through Card Games〉（https://medium.com/@JoINrbs/solving-the-spire-better-living-through-card-games-1e0dae4040aa）回傳 403；YouTube／Twitch 內容無逐字稿可抓；Baalorlord 的網站（baalorlord.tv，含 Spire 數據）未查。以上「高手策略」多為二手攻略與論壇整理，與這些玩家的說法方向一致但不能當作直接引述。
- 連勝紀錄只有 2022 年 10 月的論壇清單，未經驗證，也沒有 2023–2026 的更新。未查證的背景印象：Xecnar 之後曾把輪替角色連勝紀錄推到 20 場以上、Lifecoach 的 Watcher 連勝也遠高於此清單——請視為待查。
- 以下常見高手原則屬未查證的背景知識：(a)「前置傷害（frontloaded damage）／AoE／scaling／格擋／抽牌」的「職責（jobs）」框架（untapped.gg 有一篇〈Solving the Spire with "Jobs"〉但 403，且以 StS2 為主）；(b) 牌組不是越薄越好，A20 高手牌組常在 25–35 張，重點是「每張牌都有工作」與抽牌一致性，極薄無限牌組是特例；(c) 藥水應積極用在菁英戰與危險走廊戰以保 HP，而非囤到 Boss（搜尋摘要中有一則攻略支持此說，但來源不明確）；(d) 休息 vs. 鍛造的判斷是「下一段路會損失多少 HP」的期望值計算；(e) Jorbs 式的「慢思考」：每回合窮舉出牌順序、看抽牌堆／棄牌堆推算下回合手牌。
- Spirelogs 等統計站的具體選牌率／勝率數據未取得。
- 中文來源（巴哈姆特等）本次未搜尋到可用內容。

## 4. 開發者的設計教訓（GDC、訪談）與設計分析

### Takeaway
Mega Crit 的方法論是「兩人團隊＋全量遙測」：記錄每一局的每個決定，用選取率與獲勝牌組出現率找出過弱／過強的牌，每週更新；意圖系統則是從隱藏資訊 →「Next Turn」文字介面 → 圖示 → 加上精確數字，一路由試玩回饋逼出來的。單人遊戲不需要卡牌彼此等強，只需「都合理可用」。

### Cited Findings
- GDC 2019 演講題為「'Slay the Spire': Metrics Driven Design and Balance」，講者 Anthony Giovannetti，主題是團隊如何做平衡。— [GDC 官方消息](https://gdconf.com/news/learn-slay-spires-successful-metrics-driven-approach-game-balancing-gdc-2019)
- 原型期（由 Netrunner 玩家試玩）就建了 metrics server 追蹤每個玩家決定。Giovannetti 說團隊太小、無法憑感覺平衡這麼多牌，所以採資料驅動。— [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- 追蹤的卡牌指標：被提供時的選取率、是「勝過哪些牌」被選的、在獲勝牌組中的出現率、使用該牌時對各敵人平均受到的傷害。選取率太低＝這張牌等於不存在；獲勝牌組出現率太高＝過強。— [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- 「第一次做 metrics 時我們只有三張圖，現在至少有 90 張。」「（搶先體驗後）一小時拿到的資料比整個原型期還多。」— [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- 案例 Dual Wield：幾乎沒人選 → 改成可複製手中任意牌 → 數據顯示過強（Giovannetti：「完全壞掉」）→ 限制為只能複製特定類型。案例 Awakened One：Power 多的牌組勝率異常低 → 放慢其力量成長並改為整體傷害加成 → 之後數據顯示更多人能打過。— [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- 卡牌是成批加入以形成流派（archetype），再個別調整；團隊願意砍掉整個流派。每週更新讓錯誤能快速修正。因為是單人 roguelike，牌組不必等強，可為「有趣」而非嚴格平衡來調。— [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- 質性回饋：公開 Discord 以標籤分類（bugs、feedback），由 bot 轉給團隊；Giovannetti 重視一篇論證充分的貼文勝過一群人喊 nerf。— [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- 意圖系統的演變：敵人意圖最初是隱藏的；之後從「Next Turn」系統改為以圖示表示的「Intents」；再之後因試玩者覺得更投入而加上精確數字。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)
- Giovannetti 講述（Ars Technica「War Stories」影片，僅見於搜尋摘要與轉載，逐字稿有瑕疵）：舊介面在多敵人戰鬥時，每次想知道敵人要做什麼都得點那隻敵人；解法是在每隻敵人頭上放圖示。敵人有固定行動模式的，也有依玩家行為改變意圖的；玩家可據此規劃，例如敵人要自我強化的回合就全力進攻。— [nintygamer 轉載：How Slay the Spire's Original Interface Almost Killed the Game](https://nintygamer.com/slay-the-spire-war-stories/)（本次抓取失敗，內容取自搜尋摘要）
- 靈感來源：想把 roguelike 與 Dominion 式牌組構築結合，部分受 Netrunner 啟發；Netrunner 高手協助測試。引擎為 libGDX。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)
- 卡牌設計流程：腦力激盪「數千種」卡牌設計再去蕪存菁，經「嚴格而大量的試玩」迭代。團隊「相信要獎勵玩家的精通」，且因為是單人遊戲「不必擔心強力 combo 的典型壞處」。敵人設計目標是「以獨特方式挑戰不同策略」，使單一優勢策略無法通吃。對於失敗後的動力，重點是讓玩家能很快開始嘗試新策略。— [Game Developer: Road to the IGF](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)
- 商業脈絡：2017 年底搶先體驗，頭幾週僅約 2,000 套；被一位中國熱門實況主介紹後暴增；2018-06 達 100 萬套，2019-03 達 150 萬套；2019-01 正式版。實況主回饋也協助平衡。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)
- Zvi 的設計分析（2018-12）：顯示敵人意圖把戰鬥變成可讀的謎題，是核心創新；遊戲把「所有樂趣都給玩家」；高頻率的小型隨機選擇（三選一、商店貨架、升級哪張）讓每局故事不同；卡牌與遺物「完全沒有嘗試彼此平衡」，強牌因此令人興奮；敵人種類少起初看似缺點，後來判斷為優點，因為讓玩家能針對已知敵人規劃。— [LessWrong](https://www.lesswrong.com/posts/MEimkSwwuRgiPaZaY/review-slay-the-spire)
- Slay the Spire 2（簡述）：2024-04 公布，2026-03-05 進入搶先體驗，改用 Godot，Ironclad／Silent／Defect 回歸並新增 Necrobinder、Regent，支援四人合作；Ascension 壓縮為 10 級。開發者提到早期曾想縮減卡池但測試者反彈。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)；[PCGamesN](https://www.pcgamesn.com/slay-the-spire-2/ascension-levels)；[PC Gamer](https://www.pcgamer.com/games/roguelike/slay-the-spire-2-dev-says-an-early-idea-was-to-actually-reduce-the-card-pool-but-players-hated-it-we-need-new-stuff/)
- 官方桌遊版（Contention Games，最多 4 人合作）2022-11 Kickstarter 六分鐘達標、募得近 400 萬美元——可作為「殺戮尖塔如何改成合作」的現成參照。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)

### Inferences
- 意圖系統三段式演進（隱藏 → 需點擊查看 → 常駐圖示 → 加數字）的方向一致：每一步都在降低「取得決策所需資訊」的成本。對合作遊戲而言這更關鍵，因為多名玩家需要同時讀同一個盤面並討論。
- 「選取率」＋「獲勝牌組出現率」兩個指標就足以找出大部分問題牌；小團隊在原型期就可用極低成本埋點實作。
- 「敵人種類少反而是優點」與高手「為下一個問題選牌」互為因果：玩家必須能預期接下來會遇到什麼，選牌才是策略而非賭博。
- 開發者明說「單人所以不怕強 combo」。反推：合作版必須重新檢視強 combo 與無限 combo（一人自轉十分鐘、其他人乾等），這是原作沒有解決過的問題。

### Gaps
- GDC 演講本體未直接讀到（多個可找到的摘要為 AI 生成的第三方整理，未採用）；影片在 GDC YouTube 頻道（影片 ID 據摘要站為 7rqfbvnO_H0，未驗證）。
- 「為什麼能量是 3」「卡牌獎勵節奏為何是每場三選一」：未找到開發者直接說明。
- Game Maker's Toolkit 是否有專門分析殺戮尖塔的影片，本次未查到可引用內容；PC Gamer 的設計師訪談頁面抓取後無正文。
- Casey Yano 個人的訪談論述未取得。
- Ars Technica War Stories 的原始頁面未直接讀取，意圖系統的細節以 Wikipedia 敘述為準較安全。

## 5. 改編時必須保留的設計支柱

### Takeaway
以下五項是有來源支持、彼此扣連的支柱：可讀的敵人意圖、高頻率的小型有意義選擇、HP 作為跨戰鬥的持久資源、不求等強但能互相放大的遺物／卡牌、以及全圖可見的風險／報酬選路。拿掉其中任一項，其他幾項的策略深度都會跟著塌。

### Cited Findings
- 可讀意圖：開發過程證實隱藏／需點擊的意圖差點毀了遊戲體驗，改為常駐圖示並加數字後玩家更投入。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)；評論者稱其為核心創新 — [LessWrong](https://www.lesswrong.com/posts/MEimkSwwuRgiPaZaY/review-slay-the-spire)
- 高頻小選擇：每場戰鬥後三選一、商店貨架、營火二選一、Neow 四選一。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)；[wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)；[wiki.gg Neow](https://slaythespire.wiki.gg/wiki/Neow)；[LessWrong](https://www.lesswrong.com/posts/MEimkSwwuRgiPaZaY/review-slay-the-spire)
- HP 為持久資源：戰鬥間不自動回滿；營火只回 30% 且與升級互斥；Boss 後回復在 A5 起只有已損失量的 75%。— [wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)；[wiki.gg Ascension](https://slaythespire.wiki.gg/wiki/Ascension)
- 風險／報酬選路：菁英必掉遺物且 Rare 機率 10%（一般 3%）；Boss 前必有營火；中段必有寶箱；開發者明言選路增添風險／報酬與規劃。— [wiki.gg Cards](https://slaythespire.wiki.gg/wiki/Cards)；[wiki.gg Map Generation](https://slaythespire.wiki.gg/wiki/Map_Generation)；[Game Developer](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)
- 不求等強：開發者只求每張牌「合理可用」，並為趣味而非嚴格平衡調整；同時刻意壓低無限 combo 的出現率。— [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- 敵人作為「考題」：敵人被設計成以不同方式挑戰不同策略；簡單池／困難池分段。— [Game Developer](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)；[wiki.gg Map Locations](https://slaythespire.wiki.gg/wiki/Map_Locations)
- 規則極小：5 抽、3 能量、複雜度外掛於卡牌與遺物。— [LessWrong](https://www.lesswrong.com/posts/MEimkSwwuRgiPaZaY/review-slay-the-spire)

### Inferences
（以下為針對「2–3 人合作＋板塊式鬼屋探索」的推論，非來源直接陳述）
- 選路 → 探索的轉譯：原作選路之所以是策略，是因為整張地圖事先可見、玩家能數出「這條路有幾隻菁英、幾個營火」。Betrayal 式翻板塊是未知的。若完全未知，「以 HP 為預算規劃風險」就不成立；建議至少提供部分預告（例如板塊背面的類型標記、相鄰房間的徵兆、或可購買／施法取得的偵察資訊），保留「知情的冒險」。
- HP 持久性在合作中的轉譯：需要決定 HP 是個人資源還是團隊可互相轉移的資源。原作的張力來自「回血稀缺且與升級互斥」；若隊友能便宜地互相治療，張力會消失。
- 意圖在合作中的轉譯：除了顯示「做什麼、多少」，還要顯示「對誰」，否則多人無法分工擋傷。
- 高頻小選擇：原作一場走廊戰大約幾分鐘就換來一次三選一。合作遊戲每回合時間乘以人數，若戰鬥拉長而獎勵頻率不變，「決策密度」會被稀釋——需壓縮單場戰鬥長度或讓獎勵同時發放、各自選擇。
- 遺物協同：原作遺物是被動、常駐、可疊加的規則修改器，玩家不需操作就能感到 build 成形。鬼屋題材的「物品／預兆（Omen）」很適合承接這個位置。
- 依幕遞進的考題（傷害 → AoE／防禦 → scaling）需要對應的敵人設計，否則卡牌評價不會隨進度變化，選牌會退化成固定 tier list。

### Gaps
- 沒有找到開發者或評論者明列「改編時必須保留的支柱」清單；本節的支柱選定是依據任務指定項目＋上述來源的交叉支持，屬綜合判斷。
- 官方桌遊版如何處理合作下的意圖目標、HP、選路，是最直接的參照，但屬另一位研究者的範圍，本次未查。

## 6. 類殺戮尖塔作品的常見陷阱

### Takeaway
原作設計者本人認為部分仿作「改錯了方向」或「借得不夠」，但沒有點名具體項目；評論與設計圈較具體的批評集中在：削弱牌組瘦身手段、讓抽牌隨機性蓋過玩家計畫、把機制當貼紙硬貼而不整合。這方面的高品質一手分析偏少。

### Cited Findings
- Anthony Giovannetti（Rock Paper Shotgun 訪談，GamesRadar 2023-11-10 轉述）：他會盡量玩大多數仿作；「有時我看到某個決定把東西改成我認為比 Spire 倒退的方向」；「為什麼？我們已經示範過為什麼這樣最好！」；但也說看事物如何演化總是有趣。文章未指出具體遊戲或具體改動。— [GamesRadar](https://gamesradar.com/slay-the-spire-dev-thinks-some-imitators-of-its-roguelike-deck-builder-dont-go-far-enough-we-showed-you-why-this-was-best)
- Edge 雜誌對 Monster Train 的評論指出：抽牌隨機性常讓你拿不到計畫中的起手佈局，高難度下開局不順幾乎等於可以放棄。— [Edge（PressReader）](https://www.pressreader.com/australia/edge/20200716/283794266093188)（搜尋摘要層級）
- 有開發者向的評論主張：若遊戲沒有提供足夠的「剔除」牌組手段，等於拿走玩家最重要的策略槓桿。— 來源為搜尋摘要中的評論文章，原始出處不明確（可能為 [itch.io 貼文](https://itch.io/post/12158280)），可信度低
- 論壇觀點：問題不在 roguelike deckbuilder 本身，而在「懶惰、未經思考地套用機制」；遊戲不是單一機制。— [Lemmy 討論](https://lemmy.nekusoul.de/post/1450106/4280034)（個人意見）
- Cornell CS5152 遊戲設計課講義（2026 春，搜尋摘要層級，PDF 未能解析）把原作配方描述為重視一致性勝過不穩定的爆發；單卡本身就很強的牌要嘛太貴、要嘛太窄；並指出此類型不必然需要 roguelike 結構。— [Cornell CS5152 Lecture 15 slides](https://www.cs.cornell.edu/courses/cs5152/2026sp/lectures/lecture15/slides-15.pdf)
- PC Gamer 對原作本身的批評標題即為「精彩的類型混搭，但第三幕有問題」——原作並非沒有弱點。— [PC Gamer](https://www.pcgamer.com/au/slay-the-spire-is-a-brilliant-genre-mash-up-with-third-act-problems/)（僅標題，正文未讀）
- 原作自己踩過並修正的坑：隱藏／需點擊才能看的敵人意圖。— [Wikipedia](https://en.wikipedia.org/wiki/Slay_the_Spire)
- 原作刻意避免的坑：無限 combo 氾濫使遊玩變得無聊。— [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)

### Inferences
- 綜合第 3、4 節，可推得仿作最容易失手的地方（推論，非來源原話）：
  1. 把「流派」做成預設答案（一看到關鍵牌就鎖定路線），使選牌失去情境判斷；原作高手是按當前問題選牌。
  2. 敵人只是血量與傷害的放大版，沒有「考不同能力」的招式設計，導致不需要 AoE／scaling 的階段性轉換。
  3. 加了太多系統（裝備欄、技能樹、局外成長數值）稀釋每次選擇的重量；原作的局外解鎖只擴充卡池，不提高數值。
  4. 意圖顯示不完整或資訊散落，玩家無法在腦中算完一回合。
  5. 戰鬥太長：獎勵頻率下降，「高頻小選擇」的節奏消失。
  6. 回血太寬鬆，HP 不再是跨戰鬥資源，選路與菁英決策隨之失去意義。
- 對本專案特別相關的風險：合作模式天然拉長回合時間（陷阱 5），而鬼屋探索的未知板塊天然削弱選路規劃（第 5 節）；這兩點是把殺戮尖塔移植到「合作＋探索」時結構性的張力，而非可以事後微調的細節。

### Gaps
- 未找到系統性比較「殺戮尖塔 vs. 仿作」的高品質設計分析（GDC 演講、Game Maker's Toolkit、長篇 postmortem）；本節一手來源只有 Giovannetti 的概括性評論。
- Giovannetti 認為「倒退」的具體設計決定為何，原訪談（Rock Paper Shotgun）未直接讀到，GamesRadar 轉述中沒有細節。
- Monster Train、Griftlands、Inscryption、Balatro 等成功作品「改了什麼仍然成立」的對照分析未做；這對判斷哪些支柱可替換很有價值，建議後續補查。
