# 其他遊戲可借鑑機制研究（2-3 人合作：Slay the Spire 式卡牌戰鬥 × Betrayal 式房間探索）

> 研究日期：2026-12-14。標記說明：
> - 「Cited Findings」內每一條都附本次實際檢索到的來源；多數為搜尋摘要層級（未逐頁全文開啟），已盡量註明。
> - 「Inferences」是研究者依據來源所做的推論與「如何套用到本專案」的建議。
> - 標示 **【背景知識・未查證】** 的內容來自研究者既有知識，本次檢索未取得可引用來源，報告撰寫者引用前應再查證（尤其是數字）。
> - 本專案簡稱：AP = 每回合 3 行動點；「神秘值」= mystery value 威脅時鐘；「撤離」= Boss 死後 3 回合逃到出口。

---

## 1. 哪些機制讓「分頭行動 vs 集體行動」成為有趣的抉擇？

### Takeaway
有效的設計幾乎都是「分開有效率、但把風險集中在落單者身上，且風險來源是可見／可預測的」：噪音吸引怪物（Zombicide、Nemesis）、落單時個人資源流失較快但團隊門檻看平均（Phasmophobia）、定時「集合點」懲罰沒趕回來的人（Escape: The Curse of the Temple）、以及「全員都要到出口才算贏」的撤離條件（Forbidden Desert、Escape、Deep Rock Galactic）。反之，若分開沒有明確回報或集合沒有明確加成，玩家只會永遠抱團。

### Cited Findings

**Zombicide（噪音決定怪物流向）**
- 殭屍看得到倖存者就朝其移動；看不到時朝「噪音最大」的區域移動，每位倖存者本身也算一個噪音標記；目標區噪音相同時殭屍群會分裂。— [Ultraboardgames: Zombies Phase](https://ultraboardgames.com/zombicide/zombies-phase.php)；[Zombicide 2nd Edition 規則書](https://www.zombicide.com/dl/rulebook-zombicide-2nd-edition.pdf)
- 「視線優先還是噪音優先」在社群整理中有出入（Steam 討論稱先視線、後噪音；另一份摘要寫法不同），噪音標記在回合結束／殭屍階段後移除的時點各版本也不同。— [Steam 討論串](https://steamcommunity.com/app/286160/discussions/0/1742266164813139625)；[Zombicide Season 1 規則書](https://www.zombicide.com/dl/rulebook-zombicide-season-1.pdf)

**Nemesis（移動即擲噪音、可花牌慢走）**
- 每次進入「沒有異形也沒有其他玩家」的房間都要擲噪音骰；d6 的 1–4 會在對應編號的走廊放噪音標記；「小心移動（careful movement）」可不擲骰，代價是多棄一張牌。— [Space.com Nemesis review](https://www.space.com/entertainment/nemesis-board-game-review)；[GameRules: Nemesis](https://gamerules.com/?p=13499)；[Meeple Mountain: What's That Sound?](https://meeplemountain.com/reviews/nemesis)
- 評論稱其營造出「magical sense of tension」；BGG 評分約 8.3。— [GamesRadar Nemesis review](https://www.gamesradar.com/tabletop-gaming/nemesis-review)；[Zatu review](https://zatu.com/en-us/blogs/reviews/20-strong-nemesis-review)
- 重點：規則摘要明示「房間裡已有其他玩家就不必擲噪音」——也就是跟隊友同房是安全的、獨自開新房才有風險。— [GameRules: Nemesis](https://gamerules.com/?p=13499)

**Phasmophobia（落單流失快，但獵殺門檻看團隊平均）**
- 多數鬼以「團隊平均理智」判定能否發動獵殺，一般門檻 50%，只計算存活玩家（不論在屋內外）。— [Phasmophobia Wiki: Hunt](https://phasmophobia.fandom.com/wiki/Hunt)
- 在黑暗中、離開隊伍獨處、靠近鬼時理智掉得快。— [Prima Games](https://primagames.com/news/phasmophobia-sanity-levels)
- 例外型鬼改變分合策略：Banshee 只看單一目標玩家的理智；Shade 在有玩家與它同房時不獵殺；Demon 門檻較高（來源說法 65% 與約 70% 不一致）。— [Phasmophobia Wiki: Hunt](https://phasmophobia.fandom.com/wiki/Hunt)；[Ginx](https://www.ginx.tv/en/ghost-hunt-sanity-thresholds)；[Steam 討論](https://steamcommunity.com/app/739630/discussions/0/3112530528197824194)

**Escape: The Curse of the Temple（定時集合點）**
- 遊戲中鑼聲響起兩次，玩家必須在關門音效前回到起始房間；沒趕回的人「本局永久少一顆骰子」。最後一次鑼聲代表神殿即將崩塌，只要有任何一人沒逃出，全員皆輸。— [Casual Game Revolution](https://casualgamerevolution.com/node/1933)；[GameRules](https://gamerules.com/rules/escape-the-curse-of-the-temple/)；[Eric Postpischil 精簡規則](https://edp.org/Games/EscapeTheCurseOfTheTemple.pdf)
- 已逃出的玩家可以把自己的一顆骰子送給還在裡面的玩家。— [GameRules](https://gamerules.com/rules/escape-the-curse-of-the-temple/)

**Forbidden Desert（全員到齊才能起飛）**
- 找齊 4 個飛行器零件後，「所有玩家」必須在 Launch Pad 板塊會合才能逃離；任何一人水量歸零即全員失敗；風暴等級到骷髏也失敗。— [Wikipedia: Forbidden Desert](https://en.wikipedia.org/wiki/Forbidden_Desert)；[Official Game Rules](https://officialgamerules.org/game-rules/forbidden-desert/)
- 評論：「贏要一小時以上，輸只要不到十分鐘」。— [Meeple Like Us](https://www.meeplelikeus.co.uk/forbidden-desert/)

**Deep Rock Galactic（職業互補＋撤離倒數）**
- 達成目標後按下 M.U.L.E. 按鈕呼叫 Drop Pod，落地後有 5 分鐘抵達；Drop Pod 準時離開。— [Wikipedia: Deep Rock Galactic](https://wikipedia.com/wiki/Deep_Rock_Galactic)；[DRG Wiki: Mission](https://deeprockgalactic.wiki.gg/wiki/Mission)
- 四職業各有獨特的移動工具（Scout 照明與高處、Engineer 平台、Driller 開路、Gunner 掩護復活），撤離時 Driller 可直接鑽逃生通道。— [jeu.video 職業指南](https://jeu.video/en/guide/deep-rock-galactic-classes-coop-en)；[earlyguides tips](https://earlyguides.pages.dev/deep-rock-galactic/tips)
- 玩家抱怨點：3 人躲進 pod、1 人還在外面跑時，落單者面對全部敵人而火力只剩四分之一。— [Steam 討論](https://steamcommunity.com/app/548430/discussions/1/601905718689373646)

**Lethal Company / R.E.P.O.（配額＋時間壓力＋近距離語音）**
- Lethal Company 的核心時鐘是配額與時間（評論稱「時鐘才是真正的反派」）；R.E.P.O. 關卡時間不封頂，但待越久越難。— [IIT TechNews 比較](https://technews.iit.edu/?p=966)；[Switchblade Gaming 比較](https://www.switchbladegaming.com/co-op-games/repo/vs-lethal-company-vs-peak/)
- 近距離語音被視為爆紅主因：聲音會暴露位置，驚慌喊叫往往害自己被抓。— [PC Gamer](https://pcgamer.com/lethal-company-is-a-viral-hit-in-no-small-part-thanks-to-all-the-intense-shouting)；[summerengine](https://www.summerengine.com/blog/games-like-lethal-company)
- 死亡處理差異：Lethal Company 早期死人仍有機會把配額補回來；R.E.P.O. 則較直接結束。— [IIT TechNews](https://technews.iit.edu/?p=966)

**Mansions of Madness 2nd ed.（App 驅動探索）**
- App 取代 Keeper：生成地圖、生怪、觸發 Mythos 事件、出謎題；玩家以「透過 App 揭示探索標記」為一個行動。每輪分調查員階段與 Mythos 階段（Mythos 事件、怪物行動、恐懼檢定）。— [Wikipedia: Mansions of Madness](https://wikipedia.com/wiki/Mansions_of_Madness)；[lehi rules 摘要](https://lehi-innovation.github.io/boardgame-rules/rules/mansions-of-madness-second-edition/)；[FFG 產品頁](https://fantasyflightgames.com/products/mansions-of-madness-second-edition)

**Marvel Champions（「形態」決定敵人做什麼）**
- 玩家在 hero 形態時反派「攻擊」，在 alter-ego 形態時反派「推進陰謀（scheme）」；若所有人同時躲進 alter-ego，陰謀會無人阻擋。— [Marvel Champions 規則書](https://images-cdn.fantasyflightgames.com/filer_public/80/da/80da8654-49f7-4125-b711-edd2f93da618/mc60_rulebook-web.pdf)；[FFG: Marvel Champions 介紹](https://www.fantasyflightgames.com/en/news/2019/8/1/marvel-champions/)；[J. Boger: The Superhero Dilemma](https://jboger.substack.com/p/marvelchamp)

### Inferences
- **「同房安全、獨開新房有風險」是最乾淨的分合規則**（Nemesis）：本專案可讓「獨自進入未探索房間」+1 神秘值或擲噪音，而「跟隊友一起進」不加；或提供「花 1 AP 小心移動＝不加神秘值」的選項，把 3 AP 經濟與威脅時鐘直接掛鉤。
- **噪音＝敵人尋路目標**（Zombicide）可以把「分頭」變成主動戰術：一人刻意製造噪音當誘餌，把徘徊怪拉離正在搜索的隊友。對巫女的紙式神特別合適——式神可當作「會發出噪音的假目標」。
- **個人資源流失 vs 團隊門檻看平均**（Phasmophobia）：若神秘值的某些增量是「每個落單玩家 +1」，而 Boss 解封門檻看全隊總值，分頭就變成「用時鐘換效率」的顯性交易。也可仿 Banshee／Shade 做「怪物個性」：有的怪只追落單者、有的怪只在房內人數 ≥2 時才現身，讓分合答案隨怪物而變。
- **定時集合點**（Escape 的鑼聲）適合做成神秘值門檻事件：例如神秘值到達某刻度時「鐘響」，下一輪結束前不在同一房（或不在有燈的房）者受永久性懲罰（牌庫塞一張詛咒／手牌上限 −1）。它強迫玩家規劃「散開—收攏」節奏，而不是永遠散或永遠聚。
- **全員到齊才算贏**（Forbidden Desert、Escape）會讓 3 回合撤離更緊張，但也是高挫折來源（DRG 的 Steam 抱怨）。折衷：已到出口者可像 Escape 那樣「把資源送給還在裡面的人」（給一張牌／一點 AP），讓先逃者仍有事做。
- **Marvel Champions 的形態機制**可映射為「房內／房外」或「戰鬥中／探索中」：在戰鬥房的玩家吸引攻擊，不在戰鬥的玩家會讓神秘值上升——兩種狀態各自觸發不同懲罰，自然產生「誰去打、誰去搜」的分工。
- **職業專屬移動／探索工具**（DRG）比純戰鬥差異更能支持分頭：例如魔女可遠端引爆延遲法術支援隔壁房、咒術師的符咒可貼在「門」上、巫女式神可代替本體去開房。
- 【背景知識・未查證】Betrayal 原作的房間事件／預兆抽牌本身不區分落單與否，這是原作「分頭無代價」的來源；Gloomhaven 系列則因怪物以最近目標為焦點而自然鼓勵站位分工。兩者皆未在本次檢索取得來源。

### Gaps
- Mansions of Madness 2nd ed. 對「分頭」的具體懲罰（怪物朝最近調查員移動、恐懼檢定範圍）本次檢索無來源。
- Nemesis 噪音骰的「Danger／Silence」面的精確效果、以及走廊已有噪音時觸發遭遇的規則：官方規則書 PDF 連線逾時，未能查證。
- Lethal Company 與 R.E.P.O. 的 MDA 學術比較（[BINUS 期刊](https://journal.binus.ac.id/index.php/jggag/article/view/14384)）僅見摘要，內文未讀。
- Zombicide「視線 vs 噪音」的優先序各來源不一致，需以實際版本規則書為準。
- Space Hulk: Death Angel 的隊形／朝向／支援標記規則本次未取得內容（僅得到規則書評價兩極：「清楚」vs「labyrinthine drivel」）。— 參見 [Miniature Market review](https://miniaturemarket.com/reviewcorner/space-hulk-death-angel-review)、[CasualEffects 重寫規則](https://morgan3d.github.io/articles/2017-05-29-space-hulk)（未開啟全文）。

---

## 2. 哪些機制能在出牌上創造跨玩家連鎖（set-up / pay-off）？

### Takeaway
跨玩家 combo 的三種成熟做法是：(a) **共享的敵方狀態**（debuff／標記是全隊公共資源，誰都能疊、誰都能引爆——Slay the Spire 2、Across the Obelisk）；(b) **時序錯位的準備—施放**（Aeon's End 本回合 prep、下回合 cast，加上隨機回合順序牌堆；Spirit Island 的 fast／slow）；(c) **站位／推拉**（Roguebook 前後位、HELLCARD 與 Ragtag Heroes 的怪物位置）。共同前提是玩家「同時行動」或「可自由決定結算順序」，否則等待時間會吃掉合作樂趣。

### Cited Findings

**Slay the Spire 2（2026 EA，最直接的對標）**
- 支援最多 4 人線上合作，只能透過 Steam 好友邀請，無公開配對、無本機同樂；合作是獨立模式，有「多人專屬卡牌」與團隊協同。— [PC Gamer: How multiplayer works](https://www.pcgamer.com/games/roguelike/slay-the-spire-2-multiplayer-co-op)；[Steam 頁面](https://store.steampowered.com/app/2868840/_/)
- 指南類來源描述為「同時進行回合（simultaneous turns）、共享 debuff」，玩家共用地圖並對路線投票，敵人血量隨人數縮放並有打全隊的 AoE。— [allthings.how 機制整理](https://allthings.how/slay-the-spire-2-co-op-multiplayer-every-mechanic-and-rule-explained/)；[blast.tv](https://blast.tv/gaming/news/slay-the-spire-2-co-op-explained)（以上為搜尋摘要，未逐頁核對各句歸屬）
- Alinea 的整理：敵人血量縮放並對全隊發動協同攻擊；營火可「Mending」治療隊友；有地圖手繪工具協助路線規劃；獎勵衝突用猜拳／隨機解決。— [Alinea Analytics](https://alineaanalytics.substack.com/p/slay-the-spire-2-one-of-the-best)
- 評價：PCGamesN 標題「光是合作模式就值得買」；PC Gamer 評論者認為合作比單人更耐玩；但 EA 階段平衡尚未到位。多人模式的 Ascension 進度與單人分開計算。— [PCGamesN](https://www.pcgamesn.com/slay-the-spire-2/co-op-impressions)；[PC Gamer](https://www.pcgamer.com/games/roguelike/slay-the-spire-2-multiplayer-co-op)

**Aeon's End（準備—施放錯位＋隨機回合順序）**
- 牌庫「永不洗牌」；回合順序由獨立的 turn order deck 決定，每個回合結束後翻一張決定下一個是誰（玩家或 nemesis），且不可偷看。— [Aeon's End: War Eternal 規則書](https://cs.uwaterloo.ca/~dtompkin/archive/dtlib/base/Aeon's%20End%20-%20War%20Eternal.pdf)；[Aeon's End Wiki: Player Turn](https://aeonsend.fandom.com/wiki/Player_Turn)
- 玩家回合三階段依序進行，第一個是 Casting Phase：施放「先前已 prep 在 breach 上」的法術；每位法師有需集滿 charge 才能發動的獨特能力。— [Aeon's End Wiki: Player Turn](https://aeonsend.fandom.com/wiki/Player_Turn)；[rulespal 規則書](https://rulespal.com/aeons-end/rulebook)
- 兩種失敗條件：全員 exhausted，或據點 Gravehold 生命歸零（初學設定 Gravehold 生命各來源寫 30 或 35，不一致）。— [Official Game Rules](https://officialgamerules.org/game-rules/aeons-end-complete-rules/)；[Beginners Guide](https://m102.nthu.edu.tw/~s102061202/Aeon%20End/Aeons_End_Beginners_Guide.pdf)

**Spirit Island（fast／slow 時序＋自由結算順序）**
- Fast power 在 Invader Phase 之前結算，Slow power 在之後；同一階段內各玩家的能力可依玩家想要的任意順序結算，只要不互相打斷。— [Dized: Fast Power Phase](https://rules.dized.com/game/_7rPptSyRn6_unBi4-2eVg/a-Zr2ThLTYCy12GNVVrLMQ/what-is-fast-power-phase)；[Dized: resolve order](https://rules.dized.com/game/_7rPptSyRn6_unBi4-2eVg/ehERmpT7QluLLyqdbSG19A/in-which-order-do-i-resolve-my-fast-powers)
- 核心版侵略者行為「完全可預測」（除事件牌外）；Fear 累積後翻出 Fear 牌，在下個 Invader Phase 開頭結算。— [Dized: Invader Phase](https://rules.dized.com/game/zuxKPAGpQWaqnMZgld8YBg/0nZEYltkQnm4qrV-lyvh9g/3-invader-phase)；[Dized: Fear cards](https://rules.dized.com/game/_7rPptSyRn6_unBi4-2eVg/CqsE7ml8Q8KsHnbmRJZAcg/when-do-gained-fear-cards-get-resolved)

**Across the Obelisk**
- 四名英雄的隊伍，可單人全控或 2–4 人線上合作；500+ 卡牌、300+ 道具、16 英雄。評論認為「跨職業把拼圖拼起來找到可行 build」是最大樂趣，合作是它的決定性優點、單人不太推薦；缺點是一輪很久，合作時更久。— [Steam 頁面](https://store.steampowered.com/app/1385380/Across_the_Obelisk/)；[Indie Hell Zone review](https://indiehellzone.com/2023/10/05/across-the-obelisk/)；[Screen Rant review](https://screenrant.com/across-obelisk-game-review/)

**HELLCARD / HELLCARD II**
- 最多 3 名英雄的合作 roguelike deckbuilder，賣點是「怪物站位真的有意義」；玩家同時進行回合。評論：追求團隊協同很投入，但單場可能超過一小時；也有評論稱其「還不錯但不突出」。— [Steam 頁面](https://store.steampowered.com/app/1201540/HELLCARD/)；[IGF 2024 條目](https://igf.com/entry/2024/hellcard)；[Tech-Gaming review](https://www.tech-gaming.com/hellcard/)；[God is a Geek review](https://godisageek.com/reviews/hellcard-review/)

**Ragtag Heroes（2026 EA）／Forged Cards（預定 2026）**
- Ragtag Heroes：1–3 人；賣點是「推擠敵人、偷走敵人回合、串連團隊協同」，戰場站位（推、拉、鎖定）。— [Steam 頁面](https://store.steampowered.com/app/2067070)
- Forged Cards：2–4 人線上合作；「同時行動、以位置為基礎的戰鬥，每次三張牌」，卡牌由玩家自行鍛造。— [Steam 頁面](https://store.steampowered.com/app/4993770/)

**Roguebook（雙英雄前後位）**
- 兩名英雄一前一後，前排承受攻擊；有些牌由後排打出較便宜、有些由前排打出較強；部分效果只在「回合結束時站前排」才生效。— [PC Gamer preview](https://pcgamer.com/roguebook-is-a-deckbuilder-with-a-touch-of-magic)；[GameGrin review](https://www.gamegrin.com/reviews/roguebook-review/)
- 批評：有評論認為換位機制「沒有帶來太多有趣決策」；NME 認為相較 StS／Monster Train 缺乏可預測性。PC Gamer 78 分。— [NME review](https://www.nme.com/reviews/roguebook-review-an-expansive-deck-builder-that-lacks-focus-2974742)；[PC Gamer review](https://www.pcgamer.com/uk/roguebook-review)

**Gloomhaven 系列（每回合兩張牌、上下半動作、先攻值）**
- 每回合選兩張牌，用其中一張的上半動作與另一張的下半動作，先攻由牌上的數值決定；帶 loss 圖示的牌使用後本場移除；手牌與棄牌都不夠出牌或休息時角色 exhausted 並退場；short rest 會隨機失去一張牌。— [lehi rules 摘要](https://lehi-innovation.github.io/boardgame-rules/rules/gloomhaven/)；[Dized: Exhaustion](https://rules.dized.com/gloomhaven/rule/player-turns/exhaustion)
- 社群技巧：刻意晚出手（排在怪物之後）可以多撐一兩回合，顯示先攻與棄牌時鐘互相作用。— [Steam 討論](https://steamcommunity.com/app/780290/discussions/0/2840039920183018926)

**Cobalt Core / Sentinels of the Multiverse / One Deck Dungeon**
- Cobalt Core：單人 roguelike deckbuilder，卡牌戰鬥發生在 2D 橫向格線上（位置即閃避／瞄準）；評價「緊湊、有創意、連鎖協同」，唯一被提的缺點是內容精簡。— [PC Gamer review](https://pcgamer.com/cobalt-core-review)；[Turn Based Lovers](https://turnbasedlovers.com/review/cobalt-core-review)
- Sentinels of the Multiverse：主題與易上手受好評；反覆出現的抱怨是血量與卡牌效果的手動追蹤負擔。— [Co-op Board Games review](https://coopboardgames.com/cooperative-board-game-reviews/sentinels-of-the-multiverse-review/)；[Zatu review](https://zatu.com/blogs/reviews/sentinels-of-the-multiverse-review)

### Inferences
- **本專案的咒術師「共享符咒」已經是市場驗證過的方向**：StS2 的「共享 debuff」與多人專屬牌、Across the Obelisk 的跨職業拼圖都指向「敵人身上的狀態是全隊公共資源」。建議把符咒層數做成全隊都能加、且至少兩個職業各有一張「引爆／消耗符咒」的 pay-off 牌，避免只有咒術師自己玩自己的引擎。
- **魔女的延遲蓄力法術 ≈ Aeon's End 的 prep→cast**。Aeon's End 的張力來自「不知道下一個行動的是自己還是敵人」；本專案若採同時行動，可改用「蓄力法術在下一輪『開始時』由任一名與魔女同房的隊友決定目標／時機」來製造跨玩家接力。
- **「由左至右打出一排三張」＋跨玩家**：可借 Gloomhaven 的先攻值概念——每張牌帶一個速度值，同房玩家的排列以速度交錯結算（A 的第 1 張 → B 的第 1 張 → …），這樣「重排順序」不只是個人最佳化，而是跟隊友對拍（例如先讓咒術師的疊符牌落地，再讓魔女的引爆牌結算）。Spirit Island 的「同階段內自由協調結算順序」是更寬鬆的替代方案，規則負擔較低。
- **站位**：Roguebook 的教訓是「只有前後兩格、換位只是數值加減」容易無聊；HELLCARD／Ragtag Heroes／Forged Cards 則把位置放在「敵人」或戰場上。對本專案而言，「房間」本身就是位置層——與其在房內再做格子，不如讓牌的效果指涉「同房／相鄰房／門」。
- **同時行動幾乎是數位合作 deckbuilder 的標配**（StS2、HELLCARD、Forged Cards 皆然）。若本專案是實體桌遊，Sentinels 的手動記帳抱怨提醒：共享符咒、式神、延遲法術三種持續狀態同時存在時，要嚴控需追蹤的標記數量。
- 【背景知識・未查證】Balatro 的「由左至右依序計分、Joker 順序影響乘算」與本專案「重排一排牌」最相關，可借鑑的是「加法牌放左、乘法牌放右」這種一眼能懂的排序直覺；Dicey Dungeons 的「把骰子塞進裝備格」、Wildfrost 的倒數計時器（每單位各有 counter，歸零才行動）、Griftlands 的談判／戰鬥雙牌組、Monster Train 的三層樓＋樓層容量、Inscryption 的四條 lane 與獻祭、Nowhere Prophet 的車隊格子戰鬥、Inkbound 的「同時行動＋綁定（bind）隊友共享效果」——以上皆為研究者記憶，本次未取得來源。

### Gaps
- StS2 合作的精確數值（敵人血量倍率、復活規則、能量是否共享、多人專屬牌實例）：PC Gamer 該文正文未能擷取；搜尋中也「沒有任何來源確認共享能量」。
- Across the Obelisk 的 aura／curse 跨英雄連鎖細節無來源（僅有評論層級描述）。
- HELLCARD 的近／遠圈位置規則與「幫隊友擋傷」類卡牌細節無來源。
- Inkbound 的同時回合設計、Shiny Shoe 的 postmortem 未找到。
- Balatro、Dicey Dungeons、Wildfrost、Griftlands、Inscryption、Nowhere Prophet、Monster Train 的樓層機制細節：本次沒有檢索到可引用來源。

---

## 3. 哪些威脅時鐘／doom track／撤離設計能創造好的張力？如何調校？

### Takeaway
好的時鐘有三個特徵：(1) **有固定的底噪**（每輪自動 +1，保證遊戲會結束），再疊加**玩家行為造成的增量**（噪音、拿寶物、開新房）；(2) **門檻事件是離散且可預告的**（Arkham LCG 的 agenda、Clank! 的 rage track），讓玩家能算「還剩幾輪」；(3) **撤離階段把先前的貪婪轉化為後果**（Clank! 拿越多寶物龍越怒、DRG 5 分鐘 pod、Escape 的鑼聲）。批評多集中在「純人工倒數」的挫折感（Gloomhaven 的 exhaustion 爭論）與失控的隨機（Arkham Horror 3e 的事件）。

### Cited Findings

**Arkham Horror: The Card Game（雙牌堆賽跑）**
- Agenda deck 是遊戲推進並試圖擊敗調查員的方式，Act deck 是調查員推進的方式；每回合在 agenda 上放 1 個 doom 當計時器；場上 doom 總數（agenda 上＋其他牌上）達門檻即推進，推進時移除場上所有 doom。— [官方規則書](https://images-cdn.fantasyflightgames.com/filer_public/0e/d0/0ed09507-1705-47ed-a630-cd15885cabb0/ahc100_rulebook-web.pdf)；[ArkhamDB Rules Reference](https://arkhamdb.com/rules)；[Wikipedia](https://Www.Wikipedia.org/wiki/Arkham_Horror:_The_Card_Game)
- Act 以全隊「花費線索」推進，需求可為固定值或「每位調查員 X」（隨人數縮放）；線索通常由調查地點取得。— [ArkhamDB Rules Reference](https://arkhamdb.com/rules)；[FFG: Clues, Challenge, and Chaos](https://www.fantasyflightgames.com/en/news/2016/8/25/clues-challenge-and-chaos/)

**Marvel Champions（threat／scheme）**
- 反派回合開始時自動在 scheme 上加 threat，到門檻即推進陰謀；玩家用 thwart 值移除 threat。設計評論形容這讓玩家同時管理兩個問題並「選擇自己的毒藥」。— [Marvel Champions 規則書](https://images-cdn.fantasyflightgames.com/filer_public/80/da/80da8654-49f7-4125-b711-edd2f93da618/mc60_rulebook-web.pdf)；[J. Boger](https://jboger.substack.com/p/marvelchamp)

**Clank! Catacombs（噪音袋＋怒氣軌＋撤離）**
- 每位玩家有 30 個 Clank! 方塊；回合結束補牌時若新翻出的牌有 Dragon Attack 符號就觸發攻擊：把板上所有 Clank! 方塊倒進龍袋，再抽出「等於龍怒氣等級」數量的方塊；黑色方塊無事，有色方塊對其主人造成傷害。— [Official Game Rules: Clank! Catacombs](https://officialgamerules.org/game-rules/clank-catacombs/)
- 怒氣軌起點依玩家人數而定；拿 Artifact、釋放特定囚犯、拿 Dragon Egg 都會讓怒氣上升。Ghost 方塊抽到時傷害「所有玩家」並回到 Clank! 區（不會被消耗）。— [Official Game Rules: Clank! Catacombs](https://officialgamerules.org/game-rules/clank-catacombs/)
- 帶著 Artifact 回到起點即逃脫，得 +20 分 Mastery 並停止行動；沒有 Artifact 或困在深處者 0 分；被擊倒的玩家不再行動，但每回合仍把自己的方塊送進龍袋；龍袋抽空遊戲立即結束。— [Official Game Rules: Clank! Catacombs](https://officialgamerules.org/game-rules/clank-catacombs/)
- 評價：GamesRadar 稱其為「戰術、變化與樂趣的絕對甜蜜點」；GamingTrend 85 分；有評論建議教學時先教龍攻擊，因為它驅動所有風險決策。— [GamesRadar](https://gamesradar.com/clank-catacombs-review)；[GamingTrend](https://gamingtrend.com/reviews/clank-catacombs-review-dont-wake-the-ghost-dragon/)；[Co-op Board Games](https://coopboardgames.com/?p=29540)

**Gloomhaven（手牌即體力的 exhaustion 時鐘）**
- 批評：論壇有人稱這是「本質上令人洩氣的設計」，希望是被怪打累而不是被人工時鐘追；辯護者認為它強化主題並提供有趣的資源管理，且讓強力 loss 牌自然留到後期才用。— [Quarter to Three 論壇](https://forum.quartertothree.com/t/gloomhaven-tactical-combat-in-a-persistent-world/133841?page=15)；[Penny Arcade 論壇](https://forums.penny-arcade.com/discussion/comment/41201888)；[The Giant Brain: Gloomhaven – In Focus](https://giantbrain.co.uk/2022/03/09/gloomhaven-in-focus/)
- 有數學分析專文討論 Gloomhaven 的體力（回合數）計算。— [Peter Collingridge: Gloomhaven Stamina](https://www.petercollingridge.co.uk/explorations/mathematics-toys-and-games/gloomhaven-stamina/)

**Arkham Horror 3rd ed.（doom 擴散＋抽 token 的 Mythos cup）**
- Doom 標記在版圖各街區擴散，累積後生成 anomaly（會生怪並繼續擴散 doom）；Mythos 階段改為從杯中抽 token 來擴散 doom、生怪、產生線索，讓每位玩家都參與。— [Game Informer](https://gameinformer.com/column/2018/10/19/the-return-of-arkham-horror)；[Tabletop Gaming review](https://tabletopgaming.co.uk/reviews/arkham-horror-third-edition-review)；[FFG: The Whims of Fate](https://www.fantasyflightgames.com/en/news/2018/9/28/the-whims-of-fate/)
- 批評：對事件缺乏控制、遊戲時間長；有評論者反而更喜歡不使用 anomaly 的劇本。— [Gideon's Gaming](https://gideonsgaming.com/arkham-horror-3rd-edition-review/)；[Zatu](https://zatu.com/blogs/reviews/arkham-horror-third-edition-review)

**Darkest Dungeon（火把／壓力）**
- 壓力是每位英雄身上的量表，隨冒險累積；在沒有光源下冒險是加壓因素之一。設計者表示 Affliction 系統靈感更多來自人的經驗（Band of Brothers、Aliens）而非其他遊戲，且在 EA 期間幾乎沒改。— [Game Developer: Affliction System deep dive](https://gamedeveloper.com/design/game-design-deep-dive-i-darkest-dungeon-s-i-affliction-system)；[Wikipedia](https://wikipedia.com/wiki/Darkest_Dungeon)；[PC Gamer](https://www.pcgamer.com/how-darkest-dungeon-got-inspiration-from-band-of-brothers-and-aliens)

**Forbidden Desert／Escape／DRG／R.E.P.O.（撤離）**
- Forbidden Desert：風暴等級到骷髏即敗；難度以起始風暴等級分級。— [Wikipedia](https://en.wikipedia.org/wiki/Forbidden_Desert)；[Meeple Mountain](https://www.meeplemountain.com/reviews/forbidden-desert/)
- DRG：呼叫後 5 分鐘抵達 pod。— [Wikipedia](https://wikipedia.com/wiki/Deep_Rock_Galactic)
- R.E.P.O.：不設硬上限，改為「待越久越難」。— [IIT TechNews](https://technews.iit.edu/?p=966)

**Slay the Spire 2 的合作調校線索**
- 合作時敵人血量縮放，並加入打全隊的攻擊。— [Alinea Analytics](https://alineaanalytics.substack.com/p/slay-the-spire-2-one-of-the-best)

### Inferences
- **神秘值建議採「Arkham LCG 式」結構**：每輪固定 +1（底噪）＋行為增量（開新房、搜索失敗、落單），門檻用少數幾張可見的「議程牌」呈現（例：到 X 生成遊蕩怪、到 Y 鎖門、到 Z Boss 解封），玩家永遠能算出「最壞情況還剩幾輪」。Arkham 的「推進時清空 doom」也值得借：每過一個門檻重置，讓每一階段都是一場小賽跑而非一條長直線。
- **人數縮放**：Arkham 的「每位調查員 X 線索」與 Clank! 的「怒氣起點依人數」提供兩種做法——2 人與 3 人局應調整門檻而非調整每輪增量，否則 3 人局的行為增量會讓時鐘跑太快。
- **Clank! 的袋子是「延遲且不確定的懲罰」**：製造噪音當下無事，之後某次抽袋才算帳，而且算在製造者頭上。若本專案想保留合作感但仍讓「誰吵誰倒楣」，可用「每位玩家的顏色標記丟進神秘袋，危害發生時抽標記決定目標」。Ghost 方塊（抽到傷全隊且不消耗）則是讓袋子隨遊戲進程變毒的簡潔手法，適合對應「Boss 解封後」。
- **撤離 3 回合的調校**：Clank! 與 Escape 顯示撤離張力來自「先前的貪婪」——建議讓 Boss 戰前探索得越深／拿得越多，撤離路徑越長或越危險（例如每拿一件遺物，崩塌多抽一張危害）。3 回合 × 3 AP = 每人最多 9 步，地圖直徑與 Boss 房到出口的距離需依此反推；可借 Clank! Catacombs 的 portal（花 1 步在連結房間間瞬移）當作安全閥。— 規則依據見 [Clank! Catacombs 規則](https://officialgamerules.org/game-rules/clank-catacombs/)
- **避免 Gloomhaven 式抱怨**：若 10 張牌庫本身不當體力鐘用，時鐘壓力就全在神秘值上，敘事上較好合理化（「屋子在甦醒」而非「你累了」）。
- **避免 AH3e 式抱怨**：隨機擴散要給玩家「可處理的對象」（可關閉的 anomaly），而且劇本可以選擇不用某子系統——本專案的危害應該是可被房間設施或職業能力移除的，而不是純粹抽到就受害。
- **Darkest Dungeon 的光照**可作為房間層級的次時鐘：【背景知識・未查證】原作光照越低敵人越強但戰利品越好；可轉譯為「未點燈的房間搜索獎勵 +1 但神秘值增量 +1」。

### Gaps
- Darkest Dungeon 火把各級距的實際數值、GDC「Design Postmortem」的具體內容未取得（僅有場次頁：[GDC Vault](https://gdcvault.com/play/1023089/Darkest-Dungeon-A-Design)）。
- Clank! 原版「第一位玩家逃出後其餘玩家剩 4 回合」的倒數規則：本次來源頁面「沒有描述」此倒數，Catacombs 是否沿用未確認。
- Eldritch Horror（Mythos 牌三色分級、doom track 與 omen track）、Mage Knight（日夜輪與回合宣告結束的倒數）、Hand of Fate、One Deck Dungeon（以牌庫翻完當作時間）的時鐘細節無本次來源。【背景知識・未查證】
- 各遊戲時鐘的實際「平均局長／勝率」調校數據幾乎找不到公開資料。

---

## 4. 2-3 人合作中，如何在沒有完整叛徒的情況下處理個人目標或軟性背叛？

### Takeaway
低人數下「可能沒有叛徒」的半合作普遍被評為不適用（Nemesis、Dead of Winter 的 2 人局官方都直接改成純合作）。可行的替代方案是：保留**秘密個人目標**但移除背叛牌（Dead of Winter 的 no-betrayer 變體）、把個人目標做成**加分／獎勵而非勝負條件**、以及用 **Crossroads 式由他人持有的觸發事件**製造「隊友知道我不知道的事」的資訊不對稱。

### Cited Findings

**Dead of Winter**
- 標準設定：秘密目標牌堆＝每位玩家 2 張非背叛目標＋1 張背叛牌，洗勻每人發 1 張；因此任一局有叛徒的機率低於 50%。— [lehi rules 摘要](https://lehi-innovation.github.io/boardgame-rules/rules/dead-of-winter-a-crossroads-game/)；[Plaid Hat 官方規則 PDF](https://media.plaidhatgames.com/old_images/games/dead-of-winter/rules.pdf)
- 官方／社群變體：(a) 純合作——不用秘密目標、使用主目標的 hardcore 面、移除帶「非合作」符號的牌、不可投票放逐、同贏同輸；(b) 無叛徒——仍隨機發秘密個人目標但不加入背叛牌、不放逐；(c) 高叛徒——每人只放 1 張非背叛目標以提高叛徒機率。— [Ultraboardgames: Variants](https://ultraboardgames.com/dead-of-winter/variants.php)；[Dystopia Daily: Variants](https://dystopiadaily.com/dead-of-winter-board-game-variants)
- 2 人局使用合作規則，並補償資源：每人起始 7 張物品（原 5 張）、抽 4 名倖存者留 3 名（原留 2 名）。— [Ultraboardgames: Variants](https://ultraboardgames.com/dead-of-winter/variants.php)
- Crossroads 牌：每位玩家回合開始時，由鄰座玩家抽一張 Crossroads 牌並暗持，只有當前玩家做出牌上指定的觸發行為時才唸出（哪一側鄰座各來源說法不一）。— [boardgaming.com tips](https://boardgaming.com/gametips/dead-of-winter-a-crossroads-game)；[TechRaptor review](https://techraptor.net/content/dead-of-winter-review-exile-friends)

**Nemesis**
- 每位角色起始拿 2 張秘密目標（一張 personal、一張 corporate）；許多目標要求隊友死亡或做出不利全體的事。— [Space.com review](https://www.space.com/entertainment/nemesis-board-game-review)；[Tabletop Gaming review](https://tabletopgaming.co.uk/reviews/nemesis-review)
- 評論意見分歧：有的認為遊戲實際上偏競爭、只是偶爾結成「權宜同盟」；並明言半合作遊戲「兩人玩不好」。— [Gideon's Gaming](https://gideonsgaming.com/nemesis-board-game-review/)；[Board With Each Other podcast](https://www.buzzsprout.com/2184593/14442758)
- 續作 Nemesis: Lockdown 仍定位為非合作遊戲。— [Nemesis Lockdown 規則書](https://cdn.1j1ju.com/medias/0f/4f/16-nemesis-lockdown-rulebook.pdf)

**Betrayal at House on the Hill 3rd ed.**
- 第三版改為開局先選劇本卡，再用卡背的表決定 haunt，使故事更連貫；含 50 個新 haunt。批評仍是平衡問題與玩家淘汰。遊戲標示 3–6 人。— [GamesRadar: 3rd vs 2nd](https://www.gamesradar.com/uk/betrayal-at-house-on-the-hill-third-edition-vs-second-edition)；[GamesRadar review](https://gamesradar.com/betrayal-at-house-on-the-hill-review)；[There Will Be Games review](https://www.therewillbe.games/articles-boardgame-reviews/9013-return-of-the-betrayal-at-house-on-the-hill-3rd-edition-review)

**Clank!（競爭式撤離作為對照）**
- 各自計分、沒帶 Artifact 逃出者 0 分——顯示「貪婪 vs 活著出去」可以完全不靠叛徒身分產生張力。— [Official Game Rules: Clank! Catacombs](https://officialgamerules.org/game-rules/clank-catacombs/)

**Slay the Spire 2（合作內的輕度利益衝突）**
- 兩名玩家選同一個獎勵時以隨機／猜拳決定歸屬。— [Alinea Analytics](https://alineaanalytics.substack.com/p/slay-the-spire-2-one-of-the-best)

### Inferences
- **結論與專案原判斷一致：2–3 人不做完整叛徒。** Dead of Winter 官方 2 人直接改純合作、Nemesis 評論直言 2 人半合作不好玩，足以佐證。
- **推薦方案 A：Dead of Winter「無叛徒」式秘密個人目標**。每人一張只影響個人獎勵的小目標（例：「撤離時身上帶著某類遺物」「親手對 Boss 打出最後一擊」「全程沒進過某類房間」）。它會自然製造「我想多搜一間」vs「全隊該走了」的軟衝突，但不破壞同贏同輸。獎勵建議落在 meta 進度／下一局起始牌，而非本局勝負。
- **推薦方案 B：Crossroads 式「隊友持有的觸發牌」**。每輪由隊友替你暗抽一張「房屋低語」事件，只有你做了特定行為（獨自進房、在某類房間搜索、手上剩 0 AP）才觸發。優點：(1) 等待中的玩家有事做；(2) 與「落單」條件天然相容，可用來強化分合抉擇；(3) 在 2 人局也成立。
- **方案 C：Nemesis 式二選一目標**——開局拿兩張（個人／團隊向），在某個時點（【背景知識・未查證】原作是首次遭遇異形時）必須棄一張。可轉譯為「神秘值到第一個門檻時，每人從兩個個人目標中擇一」，讓前期探索帶著不確定性。
- **方案 D：資源分配衝突取代身分衝突**。StS2 的獎勵猜拳、Clank! 的個人計分提示：搜索到的遺物／升級牌只有一份、誰拿？撤離時誰殿後？這些就是 2–3 人足夠的「軟背叛」來源，不需要秘密身分。
- **「詛咒附身」替代「叛徒」**：【背景知識・未查證】Betrayal Legacy 與 Unfathomable／Battlestar Galactica 類設計在低人數時的常見改法是讓「被附身」成為暫時性狀態而非身分（例如某玩家該輪必須出一張由系統指定的牌）。本次無來源，列為待查方向。

### Gaps
- Unfathomable、Betrayal Legacy 以及其他「低人數叛徒」遊戲的具體規則與評價：搜尋未取得任何內容。
- Betrayal 3rd ed. 的 haunt 觸發擲骰（預兆數量）改動細節、2 人玩法的社群變體：無來源。
- Nemesis 官方純合作模式的規則細節與評價：規則書 PDF 逾時，未取得。
- Crossroads 牌由左鄰還是右鄰抽取，來源互相矛盾，需以官方規則書為準。
- 沒有找到任何量化資料說明「秘密個人目標」對 2–3 人合作遊戲留存或評價的影響。

---

## 5. 板塊／房間能力如何獲得辨識度與重玩價值？

### Takeaway
四條路線：(1) **房間本身帶機能與成本**（Clank! Catacombs 的 Market 7 金／件、Prison 花 lockpick 放囚犯、Wayshrine 遞增獎勵、portal 瞬移）；(2) **翻開時的即時效果與擺放決策**（Catacombs 可自由旋轉新板塊、部分板塊翻開即加 Ghost 方塊）；(3) **劇本層腳本化**（Mansions of Madness 由 App 決定佈局與揭示內容；Betrayal 第三版以劇本卡約束 haunt）；(4) **房間狀態隨時鐘變化**（Forbidden Desert 板塊被沙掩埋並隨風暴位移、Nemesis 的火災／故障）。「每次開房抽一張事件」的純隨機做法則容易被批評為缺乏控制。

### Cited Findings

**Clank! Catacombs**
- 走到已探索區邊緣的通道即從 Depths 牌堆翻新板塊；新板塊需整邊對齊、可自由旋轉；通道上的圖示（需要 Boots 或 Lockpick）立即生效，付不出時可換個角度擺。板塊用完就不能再探索。— [Official Game Rules](https://officialgamerules.org/game-rules/clank-catacombs/)
- 房間類型與數值：Portal（花 1 Boot 在連結的 portal 房間間瞬移）；Market（每件 7 金、可重複買）；Prison（花 1 Lockpick 釋放 2 名囚犯，囚犯給分或即時效果，如 Barbarian 給 2 Swords、Cleric 治 1 傷、Adventurer 提升龍怒、Haunted Prisoner 加 1 Ghost 方塊）；Wayshrine（放自己的標記，標記越多座獎金越高）；Monkey Shrine（3 個各值 5 分的神像）。每人起始 3 把 Lockpick。— [Official Game Rules](https://officialgamerules.org/game-rules/clank-catacombs/)
- 四張 Depths 板塊翻開時會加一個 Ghost 方塊進 Clank! 區。— [Official Game Rules](https://officialgamerules.org/game-rules/clank-catacombs/)
- 評價：相較原版固定版圖，隨機板塊讓它成為系列中重玩性最高的一作；傳送點避免玩家被困在角落。— [GamingTrend](https://gamingtrend.com/reviews/clank-catacombs-review-dont-wake-the-ghost-dragon/)；[GeekDad](https://geekdad.com/2022/11/delve-into-an-ever-changing-dungeon-with-clank-catacombs/)

**Mansions of Madness 2nd ed.**
- 選劇本後由 App 告知起始地圖佈局，探索、搜索、互動、謎題、戰鬥都經由 App 處理；可單人遊玩。Kotaku 稱其「仍是最好的合作桌遊之一」。— [Zatu review](https://zatu.com/en-us/blogs/reviews/mansions-of-madness-second-edition-review)；[Kotaku](https://kotaku.com/mansions-of-madness-is-still-one-of-the-best-co-op-boar-1839116360)；[Wikipedia](https://wikipedia.com/wiki/Mansions_of_Madness)

**Betrayal at House on the Hill 3rd ed.**
- 以開局劇本卡決定 haunt 範圍，使敘事更連貫；板塊美術更鮮明（第二版被形容為暗淡）。— [GamesRadar: 3rd vs 2nd](https://www.gamesradar.com/uk/betrayal-at-house-on-the-hill-third-edition-vs-second-edition)

**Forbidden Desert**
- 5×5 板塊中間留一格空洞代表風暴，風暴移動時板塊跟著滑動，板塊上的零件、棋子、沙標記一起移動；沙會掩埋板塊。— [Official Game Rules](https://officialgamerules.org/game-rules/forbidden-desert/)；[Ultraboardgames](https://ultraboardgames.com/forbidden-desert/game-rules.php)

**Nemesis**
- 房間內的火災與噪音標記會吸引異形；玩家在各房間搜索物品、使用房間功能。— [Official Game Rules: Nemesis](https://officialgamerules.org/game-rules/nemesis/)

**Arkham Horror 3rd ed.**
- 有獨立的事件牌堆（附牌架）與各劇本不同的 anomaly 規則；部分劇本完全不使用 anomaly。— [Tabletop Gaming review](https://tabletopgaming.co.uk/reviews/arkham-horror-third-edition-review)；[Gideon's Gaming](https://gideonsgaming.com/arkham-horror-3rd-edition-review/)

**Monster Train 2（作為「樓層即戰場」的市場對照）**
- 2025-05-21 發售，新增卡牌類型、氏族與功能；Metacritic 87、IGN 9/10。— [OpenCritic 新聞](https://opencritic.com/news/17192/monster-train-2-reaches-impressive-player-count)；[Steam 頁面](https://store.steampowered.com/app/2742830/Monster_Train_2/)

**數位新作的地圖層**
- Cardtographer：程序生成世界地圖＋文字冒險式事件抉擇。— [Steam 頁面](https://store.steampowered.com/app/3460540)
- Forged Cards：4 個生態區的隨機地圖、完全 seed 化（同 seed 重現同一局）。— [Steam 頁面](https://store.steampowered.com/app/4993770/)

### Inferences
- **房間辨識度公式（取自 Clank! Catacombs）＝「一個只在此處可做的行動」＋「明確的資源價格」＋「可能推進時鐘的副作用」**。對應本專案的「房間設施（station）」：每種房間給一個花 AP 的專屬行動（鍛造房：花 1 AP 永久替換牌庫中一張牌；圖書室：看牌庫頂 3 張並重排；祭壇：移除 1 神秘值但自己牌庫加一張詛咒），並讓其中若干房間的強力行動附帶 +神秘值。
- **房間應該與「10 張牌庫＋一排三張」直接互動**，而不只是給資源：例如「鏡之間——本房內你的排列由右至左結算」「鐘樓——本房內每回合第一張牌打兩次但神秘值 +1」。這樣房間身分會改變出牌解法，才是 StS × Betrayal 真正的交集。
- **擺放決策**：Catacombs 允許旋轉新板塊，等於每次開房都有一個小小的地圖設計選擇（把門朝向隊友或朝向出口）。對撤離階段特別有價值——前期怎麼擺，決定後期逃生路線。
- **翻開即生效的「壞房間」要少而可見**：Catacombs 只有 4 張板塊會加 Ghost。建議比照：危害型房間占比低、背面可辨識（或由神秘值階段決定哪一疊會混入），避免 AH3e 式「無法控制的隨機」批評。
- **重玩價值的三層**：房間牌堆抽樣（每局只用部分房間）→ 房間變體（同名房有 A／B 面，神秘值過門檻後翻面，類似 Forbidden 系列的板塊狀態改變）→ 劇本卡（比照 Betrayal 3e，開局劇本卡決定 Boss 池、特殊房間與門檻事件）。若是數位版，Forged Cards 的 seed 分享是低成本的社群重玩工具。
- **房間狀態隨時鐘惡化**（Forbidden Desert、Nemesis 的火災）＝撤離階段的內容來源：「崩塌」可實作為每輪翻面／移除若干已探索房間，使得 3 回合撤離路線在開跑後仍會變化；portal／密道類房間成為保命關鍵。
- 【背景知識・未查證】Betrayal 原作房間辨識度主要來自少數有常駐規則的房間（如需要檢定才能離開的房間、電梯式的神秘升降梯、可在樓層間移動的房間）與三層樓分區；Hand of Fate 把遭遇牌面朝下鋪成地城、玩家帶入的「遭遇牌組」與 Dealer 的牌混洗；Monster Train 的房間卡／樓層容量；Mage Knight 的翻開板塊揭示地點與敵人。以上均無本次來源。

### Gaps
- Mansions of Madness 是否在同一劇本內隨機化房間佈局與線索位置的程度、其重玩性評價（常見批評是劇本通關後重玩價值下降）：本次無來源。
- Betrayal 各版本房間板塊的具體能力清單與社群對「哪些房間有趣」的評價：無來源。
- Hand of Fate、Mage Knight、Dungeon Degenerates、Eldritch Horror、Cultist Simulator、Inscryption 的地圖／房間機制：本次未檢索到可引用內容。
- Monster Train 2 的樓層／房間卡／裝備與部署階段細節：搜尋只回傳銷售與評價資料。

---

## 6. 競爭版圖與市場數據：合作 roguelike deckbuilder（2024–2026）

### Takeaway
2026 年 3 月 Slay the Spire 2 以內建 4 人合作進入 EA，兩週估計賣出約 460 萬套，合作被分析師稱為「熱度的巨大推手」——這同時證明了「合作 deckbuilder」的市場需求，也意味著任何新作都得回答「為什麼不直接玩 StS2 合作」。在它之下是一段很長的空白：Across the Obelisk（35 萬套以上）、HELLCARD（約 3,400 則評論）、Inkbound（約 3,500 則評論）屬中型成功；2026 年的小型新作（Ragtag Heroes、Cardtographer、Forged Cards）評論數都在兩位數。**目前沒有找到任何一款把「房間板塊探索＋鬼屋＋撤離」與合作 deckbuilding 結合的作品**，這是可見的差異化空間。

### Cited Findings

**Slay the Spire 2（Mega Crit）**
- 2026 年 3 月初於 Steam 搶先體驗上市（來源寫 3 月 5 日或 3 月 6 日，不一致），定價 $25；首發即為 Steam 銷售榜第一，超過 Marathon 與 Resident Evil Requiem。— [PC Gamer](https://www.pcgamer.com/games/card-games/slay-the-spire-2-is-the-1-seller-on-steam-today-above-marathon-and-resident-evil-requiem/)；[TechPowerUp](https://www.techpowerup.com/346576/slay-the-spire-2-switches-up-predecessors-formula-with-4-player-co-op-gets-march-5-steam-launch)；[PC Gamer: 4-player co-op 公布](https://www.pcgamer.com/games/card-games/surprise-slay-the-spire-2-is-bringing-4-player-co-op-when-it-hits-early-access-on-march-6)
- 首週 300 萬套。— [TweakTown](https://www.tweaktown.com/news/110465/slay-the-spire-2-is-big-hit-with-3-million-copies-sold-in-just-week/index.html)；[Notebookcheck](https://www.notebookcheck.net/Slay-the-Spire-2-gameplay-co-op-and-early-access-guide.1456105.0.html)
- Alinea 估計（第三方估算，非官方）：兩週約 460 萬套、Steam 營收逾 9,200 萬美元，超過 Silksong（8,300 萬）與 Hades II（8,200 萬，自 2024/5 EA 起算）；上市時願望清單近 200 萬，一週內 31% 轉換（一般約 7%、高標 10%）；Steam DAU 峰值 220 萬；超過一半玩家遊玩逾 20 小時；39% 的玩家沒在 Steam 玩過一代。— [Alinea Analytics](https://alineaanalytics.substack.com/p/slay-the-spire-2-one-of-the-best)
- **中國市場**：中國玩家占 Steam 受眾三分之一以上；簡體中文評論好評率約 87%，整體為 94%。— [Alinea Analytics](https://alineaanalytics.substack.com/p/slay-the-spire-2-one-of-the-best)
- 評價：初期 97% 好評（4,387 則英文評論），之後為 92% Very Positive（73,600+ 則英文評論）。— [Kotaku](https://kotaku.com/slay-spire-2-steam-reviews-acts-rpg-roguelike-2000676630)；[Notebookcheck](https://www.notebookcheck.net/Slay-the-Spire-2-gameplay-co-op-and-early-access-guide.1456105.0.html)
- 合作對銷售的作用：Alinea 稱合作是「a massive driver of the current hype」，感覺是整合進設計而非外掛，知名實況主立刻開團直播帶動口碑。Alinea 並未提供合作模式專屬的銷量或遊玩比例數據。— [Alinea Analytics](https://alineaanalytics.substack.com/p/slay-the-spire-2-one-of-the-best)
- EA 預計持續一到兩年。— [Notebookcheck](https://www.notebookcheck.net/Slay-the-Spire-2-gameplay-co-op-and-early-access-guide.1456105.0.html)

**Across the Obelisk（Dreamsite Games / Paradox Arc）**
- 2022-08-16 正式版；開發者稱已售出 35 萬套以上、名列 Steam deckbuilding 前五（為當時的官方里程碑，非最新總數）。— [SteamDB patch note](https://steamdb.info/patchnotes/11955942)
- Steam 同時在線歷史峰值 14,037（2022-08-21）。— [SteamDB charts](https://steamdb.info/app/1385380/charts)

**HELLCARD（Thing Trunk）與 HELLCARD II**
- 2023-02-16 進 EA、2024-02-01 正式版；最多 3 人；Steam Very Positive，全語言約 3,355 則評論、英文 1,717 則 88% 好評。— [Steam 頁面](https://store.steampowered.com/app/1201540/HELLCARD/)；[PC Gamer](https://pcgamer.com/hellcard-brings-its-chunky-co-op-deckbuilding-to-a-full-release)
- HELLCARD II 預定 2026 Q4，擴充為最多 4 名英雄，已開放 playtest 報名。— [Steam 頁面](https://store.steampowered.com/app/5054420/)

**Inkbound（Shiny Shoe）**
- 回合制戰術 roguelike，最多 4 人組隊；Steam Very Positive，全語言約 3,504 則評論；同時在線峰值 3,229（2024-04-14）；定價 $29.99，史低 $7.49（−75%，2025-06-26）。PC Gamer 70 分：「偶爾精彩、常令人抓狂，有點太亂」；Metacritic 80／OpenCritic 81。— [Steam 頁面](https://store.steampowered.com/app/1062810/Inkbound)；[SteamDB](https://steamdb.info/app/1062810)；[PC Gamer review](https://www.pcgamer.com/uk/games/roguelike/inkbound-review/)

**Monster Train 2（Shiny Shoe，單人，作為類型天花板參考）**
- 2025-05-21 發售，數日內 Overwhelmingly Positive、同時在線峰值 17,914；之後約 9,900 則評論、95% 好評；Metacritic 87。— [OpenCritic 新聞](https://opencritic.com/news/17192/monster-train-2-reaches-impressive-player-count)；[Steambase](https://steambase.io/games/monster-train-2/reviews)
- 銷量說法不一：PCGamesN 報導上市後不久即達 50 萬；第三方 Raijin 估計 Steam 約 23.1 萬套、營收約 350 萬美元（中等信心）。兩者矛盾，可能是平台範圍（含主機／Game Pass）與估算方法不同。— [PCGamesN](https://www.pcgamesn.com/monster-train-2/roadmap-updates-dlc)；[Raijin](https://raijin.gg/app/2742830/Monster_Train_2)

**2026 年小型合作 deckbuilder 新作**
- Ragtag Heroes: CO-OP Deckbuilder（Ragtag Team）：2026-02-11 EA；1–3 人，線上與分割畫面；Steam「Mixed」，37 則評論中 64% 好評；賣點是推擠敵人、偷回合、團隊協同。— [Steam 頁面](https://store.steampowered.com/app/2067070)
- Cardtographer（Tistic Games）：「Roguelike Deckbuilder meets Text Adventure」，1–4 名 champion，線上／LAN／分割畫面合作；16 則評論 100% 好評；Steam 頁面顯示發售日 2026-10-26（先前搜尋結果顯示為 Q3 2026／未定，日期資訊不一致）。— [Steam 頁面](https://store.steampowered.com/app/3460540)
- Forged Cards（Context Games）：2–4 人線上合作，同時行動、位置導向戰鬥、自行鍛造卡牌；Steam 頁面顯示 2026-10-26，尚無評論。— [Steam 頁面](https://store.steampowered.com/app/4993770/)

**相鄰類型的訊號**
- R.E.P.O. 爆紅時已有 28,000 則 Steam 評論並獲 Lethal Company 作者公開推薦，顯示「合作＋恐怖＋撤離」在實況生態中的擴散力。— [GamesRadar](https://www.gamesradar.com/games/horror/lethal-company-creator-shouts-out-another-viral-co-op-hit-that-already-has-28-000-steam-reviews-says-it-has-the-most-funny-objective-for-a-horror-game)
- 有評論文章主張多人合作遊戲近年大量湧現。— [ComicBook](https://comicbook.com/gaming/feature/multiplayer-co-op-games-have-gotten-out-of-hand-for-one-key-reason/)

### Inferences
- **市場結構是「一個巨人＋長尾」**：StS2 之外，既有合作 deckbuilder 的評論數多落在 3,000–4,000 則等級，2026 小型新作則在 16–37 則。對獨立團隊而言，「又一款合作爬塔」幾乎沒有空間；差異化必須在 StS2 沒有的維度上——本專案的房間探索、分頭／救援、撤離正是 StS2（共用節點地圖、投票選路）沒有做的。
- **StS2 驗證的設計選擇可直接當作玩家預期基準**：同時行動、共享 debuff、多人專屬牌、敵人血量縮放＋全隊 AoE、僅好友邀請。尤其「僅好友、無配對」沒有阻礙銷售，暗示 2–3 人熟人局是可行的主要客群。
- **中國市場權重高但評價較嚴**（三分之一受眾、好評率低 7 個百分點）。本專案若為中文團隊，本地化與在地題材（巫女、符咒、式神）是優勢，但也要預期較苛刻的評論。
- **單局長度是合作 deckbuilder 的共同痛點**（Across the Obelisk「合作更久」、HELLCARD 單場超過一小時）。本專案的威脅時鐘＋3 回合撤離天然提供硬性收尾，可作為賣點（「30–45 分鐘一局的合作爬塔」之類，實際數字需自行測定）。
- **實況友善度**：StS2 與 R.E.P.O.／Lethal Company 的擴散都仰賴多人實況。分頭行動＋隔房救援＋撤離失敗是容易產生實況片段的結構，但回合制卡牌的觀看節奏較慢，需靠同時行動與短回合補足。
- **Hellcard II（2026 Q4）是最接近的同期競品**（合作、站位、最多 4 人），應追蹤其上市表現作為中型合作 deckbuilder 的最新基準。

### Gaps
- StS2 合作模式的使用比例、合作玩家留存：無公開數據（Alinea 明確未提供）。
- Across the Obelisk 的最新累計銷量：只有 35 萬＋的舊里程碑；Gamalytic 類估算本次未取得。
- HELLCARD、Inkbound 的銷量估計：未找到；僅有評論數與在線峰值。
- Monster Train 2 銷量兩來源矛盾（50 萬 vs 約 23 萬），未能釐清。
- Cardtographer 與 Forged Cards 的 Steam 頁面都顯示 2026-10-26，日期完全相同且與先前搜尋摘要不符，可能是擷取誤差；兩者是否已實際上市、上市後表現需再確認。
- 2024–2026 是否已有「deckbuilding＋合作＋板塊／房間探索」的直接競品：本次搜尋沒有發現，但搜尋涵蓋有限（未查 itch.io、未查中文／日文商店標籤、未查 Kickstarter／Gamefound 桌遊），不能斷言不存在。
- 中文來源（巴哈姆特、機核、B 站、小黑盒）對上述遊戲的評價：本次未檢索。
- 桌遊端的市場數據（Clank! Catacombs、Nemesis、Aeon's End 的銷量或募資額）：未檢索。
- 任務清單中下列遊戲本次**完全沒有取得可引用來源**，僅能依研究者記憶列在各節的【背景知識・未查證】：Frosthaven／Jaws of the Lion（個別差異）、Wildfrost、Griftlands、Dicey Dungeons、Balatro、Nowhere Prophet、Eldritch Horror、Dungeon Degenerates、Mage Knight、Forbidden Island（本次只取得 Forbidden Desert）、Hand of Fate、Inscryption、Cultist Simulator、Unfathomable。
