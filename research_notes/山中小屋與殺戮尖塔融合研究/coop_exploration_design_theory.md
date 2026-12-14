# 合作探索型 Roguelike Deckbuilder 的設計理論與實務知識（2-3 人、hot-seat、Slay the Spire × Betrayal at House on the Hill）

> 研究日期：2026-12-14。標示說明：「Cited Findings」只放本次檢索實際讀到或搜尋摘要有呈現的內容，並標明是一手（設計師本人）還是二手（評論/摘要）。凡是我憑既有知識補充、但本次沒有找到可引用來源的內容，一律放在「Inferences」或「Gaps」，並標示「未驗證」。
> 檢索限制：Zagal 等人論文 PDF（403）、eScholarship 的 quarterbacking 回顧論文（PDF 無法解析）、Justin Gary 文章（付費牆）、PC Gamer 的 StS2 co-op 說明（內文被截斷）均未能讀到全文，相關條目只能引用二手摘要。

---

## 1. Co-op 設計問題與解法（alpha player / quarterbacking、downtime、倒地與復活、人數縮放、multiplayer solitaire vs. 真實互賴）

### Takeaway
Quarterbacking 被設計師視為「設計者的責任」而非玩家素質問題；有文獻支持的解法集中在四類：(a) 資訊歸屬於個人、(b) 問題複雜到一個人無法內化全局、(c) 存在多個合理解讓討論有意義、(d) 同時行動/即時壓力。對 hot-seat 單一裝置而言，(a) 與 (d) 天生較難，(b)(c) 與「非對稱角色 + 行動互賴」是最可行的方向。

### Cited Findings

**Matt Leacock（Pandemic 設計師）的三策略（二手轉述其 Senet 雜誌訪談）**
- Leacock：設計師「has a responsibility to create mechanisms where everyone can shine and one player can't dominate」。— [Derek Bruff, 2023](https://derekbruff.org/2023/04/14/alpha-players-and-in-class-group-work)
- 策略一 Hidden information：「It's difficult to be domineering if the other person has autonomy or ownership of that information」；但他也承認在合作遊戲裡隱藏資訊可能顯得人工化（artificial）。— [Derek Bruff, 2023](https://derekbruff.org/2023/04/14/alpha-players-and-in-class-group-work)
- 策略二 Wicked problems：讓局面複雜到沒有人能獨自掌控；他以 Daybreak 為例，說明活動部件多到「trying to internalize the entire game state is very taxing」。— [Derek Bruff, 2023](https://derekbruff.org/2023/04/14/alpha-players-and-in-class-group-work)
- 策略三 Nuance problems：設計「有很多正確答案」的挑戰，因為這會「lead to lots of discussions」。— [Derek Bruff, 2023](https://derekbruff.org/2023/04/14/alpha-players-and-in-class-group-work)
- Leacock 的個人網站列有 2008 年 Google Tech Talk「Cooperation and Engagement: What Can Boardgames Teach Us」與 2017 年與 Rob Daviau 的 GDC 演講（Pandemic Legacy），可作為一手來源進一步查閱；本次未取得內容。— [leacock.com/talks](https://www.leacock.com/talks)

**具體機制清單與各自缺點（二手分析，Matt Montgomery, 2025-03-26）**
- 資訊留在各自的「zone of play」（Daybreak：卡牌擺在自己面前，他人不易閱讀）；缺點：強勢玩家仍可探身過來指揮，只是「變難」而非不可能。— [Don't Eat the Meeples](https://www.donteatthemeeples.com/p/mitigating-quarterbacking-cooperative-games)
- Simultaneous play（Daybreak 全員同時行動）是一種 forcing function，迫使每人專注自己的事。— [Don't Eat the Meeples](https://www.donteatthemeeples.com/p/mitigating-quarterbacking-cooperative-games)
- Real-time + 有限規劃（Now Boarding、Magic Maze 的沙漏與分散的移動方向、Mental Blocks 的有限視角）；缺點：規劃變得「slightly theoretical」，因為新資訊隨時改變局面。— [Don't Eat the Meeples](https://www.donteatthemeeples.com/p/mitigating-quarterbacking-cooperative-games)
- 隱藏手牌作為遊戲本體（The Mind、The Crew、The Gang）；作者指出若拿掉隱藏資訊，這些遊戲會變得 trivial，亦即隱藏資訊不是附加的防呆而是玩法核心。— [Don't Eat the Meeples](https://www.donteatthemeeples.com/p/mitigating-quarterbacking-cooperative-games)
- 非對稱角色 + 私人手牌（Spirit Island）；作者明言它「isn't immune」，老手仍可指導新手，只是要花時間。— [Don't Eat the Meeples](https://www.donteatthemeeples.com/p/mitigating-quarterbacking-cooperative-games)

**Spirit Island（R. Eric Reuss 設計）為何抗 quarterbacking（二手評論，Adam Factor, 2018；非 Reuss 本人說法）**
- 「there is no one 'best' line of play at any given moment」；每位玩家的 spirit「has its own rules and tempo」；資訊量大到「you can't possibly handle it on your own」。— [Sprites and Dice](https://spritesanddice.com/posts/spirit-island-cure-quarterbacking/)
- 互賴的典型形式是交換式協助：「I can reach that territory for Jack if Jill can cover this space on my board for me」。— [Sprites and Dice](https://spritesanddice.com/posts/spirit-island-cure-quarterbacking/)

**Justin Gary（Ascension 設計師）的檢驗問句（一手，文章後半為付費牆）**
- 他在測試 The Lord of the Rings: Ascension 合作模式時，測試者提出：「What is my presence here actually doing to change the game compared to just one person manually running an extra position?」Gary 認為大多數合作遊戲的誠實答案是「not much」。— [Justin Gary, "Why Cooperation Is Hard to Design"](https://justingarydesign.substack.com/p/the-quarterback-problem)

**學術文獻：Zagal, Rick & Hsi (2006), "Collaborative games: Lessons learned from board games", Simulation & Gaming 37(1), 24-40**（以 Knizia 的 Lord of the Rings 為主要分析對象；以下為部落格書評轉述的條文，非論文原文逐字）
- 論文產出 7 個觀察、4 個 lessons、3 個 pitfalls。— [DePaul 論文紀錄](https://scholars.depaul.edu/en/publications/collaborative-games-lessons-learned-from-board-games/)
- Lesson 1：合作遊戲應引入「perceived individual utility」與「team utility」之間的張力。— [書評轉述](https://grdphil.blogspot.com/2010/11/review-collaborative-games-lessons.html)
- Lesson 2：應允許個別玩家「without the consent of the team」做決定與採取行動。— [書評轉述](https://grdphil.blogspot.com/2010/11/review-collaborative-games-lessons.html)
- Lesson 3：玩家必須能把結果（payoffs）追溯回自己的決定。— [書評轉述](https://grdphil.blogspot.com/2010/11/review-collaborative-games-lessons.html)
- Lesson 4：為鼓勵無私決策，應賦予玩家不同的能力或責任。— [書評轉述](https://grdphil.blogspot.com/2010/11/review-collaborative-games-lessons.html)
- Pitfall 1：為避免遊戲退化成一人替全隊決策，必須提供足夠的合作理由（rationale for collaboration）。— [書評轉述](https://grdphil.blogspot.com/2010/11/review-collaborative-games-lessons.html)
- Pitfall 2：玩家必須在乎結果，且結果要令人滿足。— [書評轉述](https://grdphil.blogspot.com/2010/11/review-collaborative-games-lessons.html)
- Pitfall 3：要能重複遊玩，每次體驗必須不同，且挑戰需要演進。— [書評轉述](https://grdphil.blogspot.com/2010/11/review-collaborative-games-lessons.html)

**Downtime 與回合節奏**
- Morgan McGuire 的 Beyond Control 設計日誌：測試者在「大家都在移動」時覺得輪流行動很煩；作者試過同時移動但因碰撞/約束系統過於複雜而放棄，最後讓「彼此不可能互相干擾的實體同時移動」；並記錄「Co-op gives more freedom for pacing」。— [Morgan McGuire, Beyond Control design doc](https://morgan3d.github.io/articles/2020-08-20-beyond-control/index.html)
- RoboRally 評論指出其時間問題在 5-6 人時惡化（人數愈多 downtime 愈嚴重）。— [RoboRally 評論彙整（搜尋摘要）](https://thinkingasaprofession.blogspot.com/2010/07/roborally-review.html)

**玩家淘汰**
- Nemesis 的 player elimination 在評論間評價兩極：Ars Technica 稱讚，Tabletop Gaming 則把遊戲長度、複雜度與 player elimination 列為缺點（遊戲時間 90-180+ 分鐘）。— [Wikipedia: Nemesis](https://en.wikipedia.org/wiki/Nemesis_(board_game))

**Slay the Spire 2 co-op（2026 年 3 月 Early Access，最多 4 人）**
- Mega Crit 的 co-op 並非單純放大單人模式：有只在 co-op 出現的卡牌以鼓勵隊伍 synergy；隊伍像傳統 RPG party 一樣作為一個單位移動；兩人選同一獎勵時由 RNG 決定歸屬。上市時媒體指出敵人如何隨人數縮放仍不清楚。— [PC Gamer: How multiplayer works in StS2](https://www.pcgamer.com/games/roguelike/slay-the-spire-2-multiplayer-co-op)；[PC Gamer: 4-player co-op 公告](https://www.pcgamer.com/games/card-games/surprise-slay-the-spire-2-is-bringing-4-player-co-op-when-it-hits-early-access-on-march-6)

### Inferences
- 對本專案的直接檢驗：把 Justin Gary 測試者的問句當作每個原型的驗收題——「第二位玩家的存在，和一個人操作兩個角色相比，改變了什麼？」如果答案是「沒有」，該原型就是 multiplayer solitaire 或可被 quarterback。
- Hot-seat 單裝置使 Leacock 的「hidden information」與 Montgomery 的「zone of play」幾乎失效（所有資訊在同一螢幕上）。因此可行槓桿剩下：wicked/nuance problems（多個合理解）、非對稱角色、Zagal Lesson 2（個人可不經團隊同意行動）、以及交換式互賴（「我幫你處理那邊，你替我擋這邊」）。
- 「draw 3、排序、整排打出」本身是個人專屬的小謎題：若排序結果會影響隊友（例如留下 buff、標記、位移敵人），就同時滿足「個人複雜度」與「互賴」；若不影響隊友，就是 multiplayer solitaire。
- Zagal Lesson 3（可追溯 payoff）對 threat clock 很重要：玩家要能看出「是誰的哪個決定讓威脅上升」，否則失敗會被感受為隨機。
- 分頭行動 vs. 集合的張力，可直接用 Zagal Lesson 1 表述：分頭 = 個人效用（探索效率/個人戰利品），集合 = 團隊效用（戰鬥安全）；設計目標是讓兩者都有時是正確答案（Leacock 的 nuance problem）。
- （未驗證背景知識）Gloomhaven（Isaac Childres）以「不得說出確切 initiative 數字/卡名」的溝通限制加上同時選牌來抑制 alpha player；Pandemic 以流行病卡的間隔升級處理難度；多數合作桌遊以「依人數調整敵人數量或行動卡張數」縮放難度。這些本次沒有找到設計師本人的引文。

### Gaps
- 未找到 Isaac Childres 親自解釋 Gloomhaven 溝通限制設計理由的來源（搜尋只找到論壇討論與 AMA 的提問片段）。
- 未找到 R. Eric Reuss 本人談 quarterbacking 的引文（BackerKit 訪談與數個 podcast 存在但未取得內容）；未找到 Corey Konieczka 的相關一手論述。
- eScholarship 上有一篇回顧 quarterbacking 解法的學術文章（[連結](https://escholarship.org/uc/item/5vq7b72b)），PDF 無法解析，作者與分類法未知。
- Rocha et al. 的 co-op design patterns 論文本次未檢索到。
- 倒地/復活（downed/revive）在回合制合作遊戲中的調校數據、以及依人數縮放難度的具體公式，沒有找到可靠的一手來源。
- StS2 co-op 的回合結構（是否同時行動）、倒地處理、敵人縮放細節：PC Gamer 內文被截斷，無法確認。

---

## 2. Hidden traitor / semi-co-op 在低人數（2-3 人）

### Takeaway
本次沒有找到任何權威設計師來源直接論證「traitor 機制在 2-3 人為何失效」；可得的證據是間接的：專為 2-3 人設計的隱藏身分遊戲確實存在但屬例外，而 Betrayal 與 Dead of Winter 受到的主要批評（haunt 不平衡、秘密目標不平衡、規則溝通被保密需求破壞）在低人數下只會更嚴重。較安全的方向是「與團隊勝利相容的個人目標」或「可選擇的背叛」，而非強制 hidden traitor。

### Cited Findings
- 搜尋結果中的評論普遍表示低人數的 social deduction 遊戲難找；被點名為例外的是專為 2-3 人設計的 Mantis Falls（「sometimes cooperative」的隱藏身分遊戲），以及 Dawn（玩家可在遊戲中途自行選擇背叛或合作的 semi-coop 機制）。這些都是評論/商品描述層級的來源。— [Skeleton Code Machine: Hidden Traitor](https://www.skeletoncodemachine.com/p/hidden-traitor)；[Hot Game Magnet: Dawn](https://hotgamemagnet.libsyn.com/dawn)
- Semi-cooperative 本身被描述為有爭議的設計；有論者認為當多數目標需要合作才能達成時，它更像「competitive game with negotiation elements」。（搜尋摘要未明確標示出自哪一篇，下列為最可能的來源，需再核對。）— [Press Start 期刊文章](https://press-start.gla.ac.uk/press-start/article/download/6/24/232)
- Betrayal at House on the Hill 的批評（The Thoughtful Gamer, 2017）：haunt 是遊戲最精彩也是執行最差的部分；許多劇本「unbelievably unbalanced」，結果常取決於叛徒的屬性，而屬性成長「pretty much entirely random」。— [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/)
- 同一評論指出隱藏角色帶來的溝通代價：雙方各讀各的規則書，規則含糊時「no one wants to say anything to try to figure it out so as to ruin the surprise」。— [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/)
- Betrayal 的結構補償：叛徒通常在 haunt 階段獲得能力、屬性與爪牙，以抵銷其單獨一人的劣勢。— [board-game.co.uk 評論](https://board-game.co.uk/betrayal-at-house-on-the-hill-review)
- 後續產品 Betrayal at Baldur's Gate 的評論指出設計師調整了部分機制，以緩解批評者常抱怨的平衡問題。— [Tabletop Gaming](https://www.tabletopgaming.co.uk/?p=1064)
- Tabletop Gaming 有一篇專題引述原作者 Bruce Glassco 與共同設計師 Rob Daviau 談恐怖題材與 haunt 機制（本次未讀全文）。— [Tabletop Gaming: Running from ghosts](https://tabletopgaming.co.uk/features/running-from-ghosts-the-mechanics-of-a-haunting)
- Dead of Winter：每位玩家有 secret agenda，betrayal 卡與一般 secret agenda 洗在一起；發行商把它定位為在「the good of the colony and your own needs」之間抉擇。— [Fantasy Flight Games 產品頁](https://www.fantasyflightgames.com/en/products/dead-of-winter/)
- Dead of Winter 的批評（評論彙整）：部分秘密目標相對其他目標非常不平衡；爭論最糟的案例都與秘密目標有關；遊戲附完全合作變體（略過秘密目標、使用主目標困難面），但評論者認為拿掉秘密目標會失去大部分體驗。— [TechRaptor](https://techraptor.net/content/dead-of-winter-review-exile-friends)；[Co-Optimus](https://www.co-optimus.com/editorial/1850/page/2/tabletop-co-op-dead-of-winter.html)；[There Will Be Games](https://therewillbe.games/articles-boardgame-reviews/4805-dead-of-winter-review)（搜尋摘要未逐條標明出處）
- Nemesis（Adam Kwapiński, Awaken Realms, 2018；1-5 人）：玩家有可能互相衝突的 hidden objectives；勝利條件是存活、抵達地球並完成自己選定的目標；任何玩家組合（包含無人）都可能獲勝；另有純合作與單人模式。— [Wikipedia: Nemesis](https://en.wikipedia.org/wiki/Nemesis_(board_game))
- Zagal 等人的 Lesson 1 與 Lesson 2 在理論上支持「個人效用與團隊效用的張力」以及「個人可不經同意行動」，這是 personal agenda 類機制的學術依據。— [書評轉述](https://grdphil.blogspot.com/2010/11/review-collaborative-games-lessons.html)

### Inferences
- 為何 2-3 人 traitor 會壞（推論，非引文）：(1) 2 人時身分無可隱藏，等同公開對抗；3 人時嫌疑空間只有兩個候選，推理幾乎立刻收斂。(2) 3 人中 1 人叛變 = 隊伍戰力瞬間從 3 變 2 對 1，平衡擺盪幅度比 5-6 人大得多，Betrayal 被批評的「haunt 不平衡」會被放大。(3) Hot-seat 單裝置使秘密資訊的傳遞成本極高（見第 8 節），而 Betrayal 已顯示「為保密而不敢討論規則」的代價。
- 與團隊勝利相容的個人目標（Nemesis 式「大家都可能贏，也可能都輸」）在 2-3 人較可行，因為它不需要推理空間，只需要「你會不會為了自己的目標讓團隊冒險」的張力；但 Dead of Winter 的教訓是個人目標彼此的難度必須平衡，且不能讓「最不好玩的選項是策略上最好的」（Thoughtful Gamer 的原則）。
- 對本專案最低風險的切入：先原型「公開的個人目標」（撤離時多帶某物、某房間必須由你打開）——公開資訊避開 hot-seat 的保密 UX，仍可檢驗「個人效用 vs. 團隊效用」是否產生討論。若公開版本就有趣，再考慮隱藏化。
- 「可選擇的背叛」（Dawn 式）與「temptation」機制（拿取強力但提高 threat 的獎勵）把背叛從身分變成行為，不依賴人數；這與 threat clock 天然相容。
- （未驗證背景知識）常見替代方案還包括：由系統/AI 控制叛徒、「被腐化的玩家」（玩家死亡或腐化值滿後轉為對立方，兼作淘汰玩家的回歸機制）、one-vs-many 非對稱。這些在本次檢索中沒有找到可引用的設計師論述。

### Gaps
- 沒有找到設計師或學術來源直接分析「hidden traitor 的最低可行人數」；此處結論屬推論。
- Nemesis 的「開局拿兩張目標、首次遭遇時擇一」細節，Wikipedia 條目並未記載，本次無法證實；Kwapiński 著有《Board Games on My Mind》談設計流程，但未取得內容。
- 未找到 Betrayal 第三版在 3 人局的官方調整說明，也未找到 Betrayal Legacy 的設計日誌。
- 「AI 控制叛徒」「corrupted player」的具體案例與評價無來源。

---

## 3. 探索設計（fog-of-war / tile reveal、房間辨識度、cyclic generation、lock & key、探索與戰鬥的時間張力）

### Takeaway
Betrayal 的探索階段被批評為「literally meandering」，核心原因是翻開房間缺乏決策；Unexplored 的 cyclic generation 提供了直接的對策：先生成「玩法結構」（兩條弧線、lock & key、捷徑）再轉成空間，把風險/報酬內建在路徑本身，而且小地圖反而更容易做出好結構。

### Cited Findings

**Betrayal 探索階段的已知問題**
- 評論者稱前半段是「literally meandering」；「結束回合時停留才給屬性」的房間迫使玩家放棄探索，而探索正是第一階段的重點——「If a game creates situations in which the least fun option is the best option, strategically, that's bad game design」。— [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/)
- 房間辨識度：房間多半只是隨機效果，遊戲「trying to be every horror theme at once」因而缺乏敘事連貫性——「By being everything at once it becomes nothing at all」。— [The Thoughtful Gamer](https://thethoughtfulgamer.com/2017/05/01/betrayal-house-hill-review/)

**Cyclic dungeon generation（Joris Dormans, Unexplored）**
- 一般生成器先做起點到終點的路徑再加分支與死路；cyclic 方法改為建立會回到起點的迴圈，這更接近人類設計的空間。分支式做法在關卡變大時效果變差。— [Tommy Thompson, Game Developer](https://www.gamedeveloper.com/design/unexplored-s-secret-cyclic-dungeon-generation-)
- 迴圈的弧線代表的是「the gameplay that's going to happen between these two points」，而非實體走廊——先生成抽象玩法結構，再轉譯為空間。— [Tommy Thompson, Game Developer](https://www.gamedeveloper.com/design/unexplored-s-secret-cyclic-dungeon-generation-)
- 基本 lock & key 迴圈：走 A 路遇到上鎖的門 → 走 B 路找到鑰匙 → 回 A 路開門。變體：B 路入口隱藏或在高處；A 路的陷阱在取得鑰匙後才啟動；入口在身後關閉。— [Tommy Thompson, Game Developer](https://www.gamedeveloper.com/design/unexplored-s-secret-cyclic-dungeon-generation-)
- 鎖的分類：條件式（需鑰匙）與非條件式；例子包括需暫時免疫藥水才能過的熔岩、計時鎖、會重新上鎖的鎖、單向鎖（崩塌的橋）。「不安全的鎖」（不保證有解）只用在可選區域（如密門），不用在主路徑。— [Tommy Thompson, Game Developer](https://www.gamedeveloper.com/design/unexplored-s-secret-cyclic-dungeon-generation-)
- 「短路 vs. 長路」迴圈：長路敵人較少、短路怪物較多——把風險與報酬做進路徑本身，而不是靠收集品讓分支有吸引力。— [Tommy Thompson, Game Developer](https://www.gamedeveloper.com/design/unexplored-s-secret-cyclic-dungeon-generation-)
- Unexplored 的地圖通常較小、只含幾個巢狀迴圈，但「smaller but have rather sophisticated structures and puzzles」。— [Tommy Thompson, Game Developer](https://www.gamedeveloper.com/design/unexplored-s-secret-cyclic-dungeon-generation-)
- 實作細節（Boris the Brave 逆向分析）：遊戲從 24 種預定義 major cycle 類型中選一種，決定兩條弧線的用途與關卡節奏；例子有「兩條替代路線」「ThreeLeverHub」（出口鎖在三把隨機放置的鑰匙後、門口有守衛）、「Hub」「Lake」。之後再加 minor cycles、較長迴圈與死路直到達到目標大小。— [Boris the Brave](https://www.boristhebrave.com/2021/04/10/dungeon-generation-in-unexplored/)
- 「鑰匙」是抽象符號：可以是物品、開關或一項知識；hard lock 必須先取得鑰匙，soft lock 只是讓通過變容易（例：毒免疫藥水是鑰匙，鎖是有毒巨鼠的遭遇）。鑰匙與鎖之間保留一條特殊邊，確保圖被改寫時配對仍一致。— [Boris the Brave](https://www.boristhebrave.com/2021/04/10/dungeon-generation-in-unexplored/)
- 單向門（valve）可以減少玩家回頭路，是手工地城常見技巧；抽象圖建立在 5×5 節點格上；房間之後才被指派類型（library、forge 等），每種類型有自己的裝飾、物品與 set piece 規則。— [Boris the Brave](https://www.boristhebrave.com/2021/04/10/dungeon-generation-in-unexplored/)

**Spelunky（Derek Yu）**
- 關卡是 16 個房間的網格；先隨機走出一條保證可通行的 solution path，路徑上的房間依其位置從手工模板中抽取，其餘格子填入不保證有出口的房間；陷阱、敵人與寶物在之後另行放置。Yu 承認玩家很快會認出重複的模式。（社群整理而非 Yu 本人文字，數字細節各來源略有出入。）— [Darius Kazemi: Spelunky Generator Lessons](https://tinysubversions.com/spelunkyGen/)

**探索與戰鬥的混合**
- Roguebook（Abrakam）設計師 Jean-Michel Vilain：讓玩家能控制自己的風險程度，有助於他們在下一輪找到動機（「taking less silly risks」）；玩家在「have no clue on how they lost」時會流失。— [Game Developer: Roguebook](https://www.gamedeveloper.com/design/tackling-deckbuilding-design-in-abrakam-s-roguebook)

### Inferences
- 對「房間要有辨識度」的直接作法：採 Unexplored 的順序——先決定房間在結構中的角色（鎖、鑰匙、捷徑、hub、守衛、死路寶庫），再貼上主題類型（書房、廚房、地窖）。這樣房間的名字就等於它在路徑謎題中的功能，可形成地標記憶；Betrayal 的反面教材是「房間 = 隨機效果」。
- 對「分頭 vs. 集合」的直接作法：把樓層生成成一個 major cycle 的兩條弧線——兩人各走一弧（分頭）會在遠端會合；「短而危險 / 長而安全」讓分頭本身帶風險選擇。ThreeLeverHub（三把鑰匙分散、出口有守衛）幾乎就是「2-3 人分頭取鑰、集合打 boss」的現成模板。
- 對「衝去支援別處的戰鬥」的直接作法：迴圈與單向捷徑使兩名玩家之間的圖距離可被設計；可以把「打開捷徑」做成探索的報酬（soft lock），讓先前的探索決定之後支援的 AP 成本。以 3 AP/回合計，支援距離落在 2-4 格才會形成「趕得到但要付代價」的決策。
- 「不安全的鎖只放在可選區域」可直接套用到 threat clock：主路徑（解封 boss、撤離口）必須保證可達；貪婪用的寶庫才可以不保證。
- 小地圖有利：5×5 抽象節點就足以承載一個 major cycle 加一兩個 minor cycle，對應 hot-seat 的短局長度。
- （未驗證背景知識）tile reveal 的吸引力通常歸因於資訊價值（翻開前可見門的數量/類型提示）、push-your-luck（多翻一間的風險）、與回頭路成本；本次沒有找到直接論述這些原則的一手來源。

### Gaps
- 沒有找到 Dormans 本人文字解釋「為何小關卡更適合生成」（Boris 的文章提到有引述，但本次摘要未取得原句）。
- 「fog-of-war 探索為何有趣」的理論性文章（information value、landmark memory）沒有找到可引用來源。
- Betrayal 設計師對探索階段批評的回應、以及 tile-laying 探索遊戲（如 Clank!、Mansions of Madness）的設計日誌本次未檢索。
- 混合型遊戲中「探索時間 : 戰鬥時間」的建議比例沒有找到任何量化來源。

---

## 4. Threat clock 與撤離（extraction）

### Takeaway
可引用的 extraction 設計原則幾乎都是評論層級而非設計師一手資料，但方向一致：樂趣來自「loss aversion turned into entertainment」——風險前置、解脫後置；隊伍對「何時撤離」的分歧被有意當作張力來源；而玩家必須隨時看得出哪些戰利品已入袋、哪些仍在風險中。

### Cited Findings
- Extraction 迴圈把攜帶中的戰利品變成持續升高的恐懼：「loss aversion turned into entertainment」；設計上「front-loads risk and back-loads relief」，使成功撤離因為之前的恐懼而更有報償。— [COGconnected, Liam Vale, 2026-08-13](https://cogconnected.com/2026/08/how-extraction-loops-changed-reward-design/)
- 核心鉤子是貪婪與生存的張力：每一個箱子都在誘惑玩家再深入一點；報酬節奏重點「is not about the size of the prize but the anticipation leading up to it」。— [COGconnected](https://cogconnected.com/2026/08/how-extraction-loops-changed-reward-design/)
- 調校建議（定性，無數字）：早期的撤離應該寬鬆以引導新手，之後才提高賭注（文中以 Mistfall Hunter 為例）；應內建自然停止點（如 session summary）。— [COGconnected](https://cogconnected.com/2026/08/how-extraction-loops-changed-reward-design/)
- Blight: Survival 創意總監把設計描述為圍繞 risk and reward：是否把收穫「bank」起來是玩家的關鍵選擇；他引用 Helldivers 與 Deep Rock Galactic 而非 Tarkov 作為影響來源，自稱「extraction-lite」；隊伍對何時撤離的分歧是有意的張力來源。（來源為粉絲 wiki 整理的訪談內容，可信度中等。）— [Blight Survival wiki: Risk and Reward](https://thegameswiki.com/blight-survival/wiki/risk-and-reward)
- 風險建模的實務建議：權衡 value at risk、時間成本與預期危險；若玩家分不清貨物是已入袋還是仍在風險中，就該改善狀態顯示。— [Seeles: Risk-Based Extraction for Co-op](https://www.seeles.ai/resources/blogs/how-to-build-risk-based-extraction-for-an-original-game-inspired-by-lethal-company-with-ai)
- 若失敗不帶來有意義的損失，extraction 遊戲會滑向 looter-shooter 或 battle royale。— [games.gg](https://games.gg/it/news/why-most-studios-struggle-to-make-a-successful-extraction-shooter/)
- Zagal Pitfall 3：合作遊戲要能重玩，「the presented challenge needs to evolve」。— [書評轉述](https://grdphil.blogspot.com/2010/11/review-collaborative-games-lessons.html)
- Nemesis 用固定 15 回合作為整局時鐘。— [Wikipedia: Nemesis](https://en.wikipedia.org/wiki/Nemesis_(board_game))

### Inferences
- 本專案現有結構（threat clock 解封 boss → 3 回合內撤離）已具備「目標後的時間壓力」，但缺少的可能是「攜帶中的風險」：若探索所得在取得當下就永久入袋，boss 解封後就沒有東西可失去，撤離只是賽跑。可測試「戰利品在撤離成功前都是暫時的」或「倒地者掉落攜帶物」。
- 「one more room」貪婪迴圈要成立，需要三個條件同時可見：(1) 下一間房的預期價值（門上有提示）、(2) threat clock 的當前位置與每個行動的增量、(3) 距離撤離口的 AP 成本。這三者都是 UI 問題，呼應「分不清是否入袋就改善顯示」。
- 「隊伍對何時撤離意見分歧」正是 Leacock 的 nuance problem 與 Zagal Lesson 1 的交集：個人想多拿、團隊想安全。這是 2-3 人合作中不需要 traitor 就能得到的人際張力，建議列為優先原型。
- 撤離階段的 3 回合限制與 3 AP/回合合計只有每人 9 AP；地圖直徑若大於此，分頭行動的玩家必然來不及——這可以是特色（必須事先規劃或開捷徑），也可能是挫折來源，需要實測。
- （未驗證背景知識）桌遊中的 doom track / 升級計時器（Arkham Horror 的 doom、Pandemic 的 epidemic、Betrayal 的 haunt roll）常見調校原則是「玩家行動本身推進時鐘」而非純回合計時，使時鐘成為決策成本。

### Gaps
- 沒有找到 Hunt: Showdown、Dark and Darker、Escape from Tarkov、Deep Rock Galactic 開發者談 extraction 調校的一手演講或 postmortem。
- 沒有找到 doom track / threat clock 的設計師一手文章（例如 Leacock 談 Pandemic 的 epidemic 節奏、Arkham Horror 設計日誌）；Leacock 2008 年演講存在但內容未取得。
- 沒有任何量化調校數據（計時長度、撤離成功率目標值）。
- Clank! 等「deckbuilding + push-your-luck 撤離」桌遊的設計日誌本次未檢索——它是與本專案最接近的桌遊前例，值得後續補查。

---

## 5. Roguelike deckbuilder 設計原則

### Takeaway
一手來源最一致的兩條原則是：(1) 平衡目標不是「每張牌一樣強」而是「每張牌都有位置」，並以數據支撐；(2) 清晰度優先於酷點子——玩家若不知道自己為何輸就會流失。Meta-progression 的主流共識偏向「增加選項而非數值」，但有人指出「橫向解鎖」其實也會增加強度。

### Cited Findings
- Slay the Spire（Mega Crit, Anthony Giovannetti, GDC 2019「Metrics Driven Design and Balance」）：團隊很早就採取 metrics 導向的平衡方式。— [GDC 官方介紹](https://gdconf.com/news/learn-slay-spires-successful-metrics-driven-approach-game-balancing-gdc-2019)
- Giovannetti 在 2018 年訪談：「we took a data-driven approach」，因為團隊無法手動平衡那麼多卡牌；做法是彙整每一局的數據，轉化為針對特定卡牌與敵人的具體修改。— [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- StS2 開發：早期曾想縮減卡池，但玩家強烈反對（「We need new stuff!」）；數百張卡牌構想在開發中被砍掉。— [PC Gamer](https://www.pcgamer.com/games/roguelike/slay-the-spire-2-dev-says-an-early-idea-was-to-actually-reduce-the-card-pool-but-players-hated-it-we-need-new-stuff/)；[PC Gamer](https://www.pcgamer.com/uk/games/card-games/its-kind-of-like-youre-a-butcher-hundreds-of-slay-the-spire-2-card-ideas-were-cut-during-development-in-an-incredibly-destructive-process/)
- Into the Breach（Subset Games）：遊戲在每個單位行動前預告其行動；Justin Ma：「As a game design principle, we would sacrifice cool ideas for the sake of clarity every time」；難以向測試者傳達的獨特武器與射擊模式被砍掉，要求玩家理解每個局面「restricted our game design options considerably」。— [Game Developer](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)
- 同上：傷害指示對已知敵人行為的開發者夠用，但「as soon as we handed it to someone else」就發現必須清楚標示誰在做什麼；動態示範比文字說明「a thousand times more effective」。— [Game Developer](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)
- Into the Breach 原本有城市建設、科技樹與跨任務保留的單位損傷，後來全部砍掉。— [PC Gamer](https://www.pcgamer.com/au/into-the-breach-originally-had-city-building-and-tech-trees-creators-reveal/)；另見 Matthew Davis 的 GDC 2019 Design Postmortem — [GDC Vault](https://www.gdcvault.com/play/1026333/)
- Roguebook（Jean-Michel Vilain）：刻意反對 Dominion 式「削到只剩幾張強牌」的策略——「design the game so that the player has enough motivation to usually end up with large decks of cards」；大牌組讓玩家很少看到相同的手牌，必須更常即興。— [Game Developer](https://www.gamedeveloper.com/design/tackling-deckbuilding-design-in-abrakam-s-roguebook)
- Roguebook：兩名英雄各帶 5 張起始牌；前後站位有意義，部分能力在特定位置更強，有些牌會交換位置——站位被描述為獎勵技巧的額外管理層。— [Game Developer](https://www.gamedeveloper.com/design/tackling-deckbuilding-design-in-abrakam-s-roguebook)
- Roguebook 的流失原因與對策：玩家在不知道為何輸、或覺得不公平時流失；可解鎖的 perk 用來逐步引入複雜機制並幫助卡關玩家；追求「lenticular」設計（表面簡單、逐漸顯露深度）；關鍵字能縮短牌面文字並形成可被其他牌引用的類別。— [Game Developer](https://www.gamedeveloper.com/design/tackling-deckbuilding-design-in-abrakam-s-roguebook)
- Meta-progression 之爭：傳統 roguelike 立場把 accountability 與 discoverability 放在最優先，質疑解鎖類便利功能是否相容。— [Game Developer: On Roguelikes and Metagames](https://gamedeveloper.com/design/on-roguelikes-and-metagames)
- 「Meta as variety, not power」：StS 的解鎖擴張可能性空間而不提高基礎數值；對照 Hades 的 Mirror of Night、Dead Cells、Rogue Legacy 的永久強化。（個人設計筆記網站，其引述 Mega Crit 的說法未經一手核實。）— [saschb2b game-mechanics notes](https://saschb2b.github.io/game-mechanics/concepts/meta-as-variety-not-power)
- StS 的解鎖也被視為漸進式教學：部分卡與 relic 初期鎖住並很快解鎖。— [Juha-Matti Santala notes](https://notes.hamatti.org/Gaming/Video-games/Meta-progression-with-gradual-tutorial-in-roguelike-games)
- 反方觀點（論壇層級）：把橫向解鎖與數值成長對立常是一種錯覺，因為新增選項與 synergy 本身就帶來大量強度；但也有開發者指出選項變多會讓牌組一致性下降，效果兩面。— [itch.io 開發者討論](https://itch.io/post/15194835)

### Inferences
- 10 張武器牌組、每回合抽 3：一輪循環約 3-4 回合就看完整副牌，屬於極高一致性環境。Roguebook 的論點（大牌組迫使即興）反過來提示風險：小牌組容易讓每場戰鬥的最佳排序固定化、變成重複執行。對策方向是讓變化來自牌組外部——敵人 intent、房間效果、隊友留下的狀態——而不是來自抽牌變異。
- 小牌組中每換一張牌就是 10% 的牌組，因此「換牌」獎勵應該少而重，並且優先提供改變排序邏輯的牌（條件式、位置相依），而非單純數值升級。
- Into the Breach 的清晰度原則對「排一列、由左至右結算」特別關鍵：結算前應預覽整列的最終結果（傷害、格擋、狀態），否則玩家無法歸因失敗——這也對應 Zagal Lesson 3 與 Roguebook 的流失原因。
- 敵人 intent/telegraph 是讓排序有意義的前提：若不知道敵人下一步，排序就只是算最大傷害。
- 原型階段沒有玩家數據可做 StS 式 metrics 平衡，但可以從第一天就記錄每局日誌（選了什麼牌、哪張牌從未被選、在哪個房間團滅），成本很低。
- Meta-progression：對 hot-seat 合作而言，「解鎖新武器牌組/新房間類型」（variety）比數值成長安全，因為數值成長會讓新加入的朋友與老玩家之間產生落差，並破壞難度縮放。
- （未驗證背景知識）StS 的敵人 intent 顯示被廣泛認為是該類型的關鍵創新；Monster Train、Balatro、Inscryption 等 2020 年後作品的 postmortem 本次未取得。

### Gaps
- 沒有取得 Giovannetti GDC 演講的逐字內容；關於 intent 系統的設計理由沒有一手引文。
- 沒有找到 2020-2026 年 deckbuilder roguelike（Monster Train、Balatro、Wildfrost、Cobalt Core、Across the Obelisk 等）的正式 postmortem；「pitfalls」部分僅有 Roguebook 與 StS2 的訪談。
- 合作 deckbuilder 的單局長度建議沒有來源；StS2 co-op 的單局時長亦未查到。
- 中文設計文章本次未檢索到可用來源。

---

## 6. 卡牌排序機制（順序/位置有意義的系統；co-op programming）

### Takeaway
本次找到的可引用資料有限且多為二手：programming 類遊戲的樂趣被描述為「規劃」與「執行」兩種快感的組合，秩序來自規劃、混亂來自其他行動者與場地；獨立設計日誌則給出一條可直接套用的判準——「如果最佳走法顯而易見，它就不有趣」。

### Cited Findings
- RoboRally：玩家抽 9 張移動牌、選 5 張排成程式、其餘棄掉；所有玩家同時且秘密地排程。評論把設計描述為秩序（規劃/編程）與混亂（其他機器人、輸送帶等場地元素）的混合。— [Wikipedia: RoboRally](https://en.wikipedia.org/wiki/RoboRally)；[Meeple Mountain 評論](https://www.meeplemountain.com/reviews/robo-rally/)
- RoboRally 的傷害會把負面牌加入玩家的程式/牌組；有評論指出共用牌庫可能讓玩家只抽到旋轉與單格移動（抽牌變異造成無力回合）。— [Tabletop Gaming 評論](https://www.tabletopgaming.co.uk/Reviews/roborally-review)
- Mechs vs. Minions（Riot Games）：產品經理 Chris Cantrell 表示編排行動同時動用兩種思考——規劃行動的樂趣與執行時較直覺的刺激；開發期間請來 Tom Vasel 與 Quintin Smith 提供意見。該遊戲因結合 programming 與合作玩法受到讚譽。— [Red Bull 訪談](https://www.redbull.com/ca-en/mechs-vs-minions-lol-board-game-interview)；[Wikipedia: Mechs vs. Minions](https://en.wikipedia.org/wiki/Mechs_vs._Minions)
- Morgan McGuire（Beyond Control 設計日誌）：若最佳走法顯而易見就不有趣，因此把移動做成謎題；之後加入手牌，帶來類似 Dominion 的「執行順序」選擇。— [Beyond Control design doc](https://morgan3d.github.io/articles/2020-08-20-beyond-control/index.html)
- 同上：可預期的場地危害（水、火）會使特定指令槽失效，玩家可以圍繞它規劃；作者把玩家意外發明的戰術（故意開進水裡讓壞指令短路）轉為正式機制。旋轉不可被中斷，以保持佇列可預測。— [Beyond Control design doc](https://morgan3d.github.io/articles/2020-08-20-beyond-control/index.html)
- Roguebook：位置（前/後）作為獎勵技巧的額外層，部分牌會交換位置。— [Game Developer](https://www.gamedeveloper.com/design/tackling-deckbuilding-design-in-abrakam-s-roguebook)

### Inferences
- 「draw 3、排序、由左至右結算」只有 3! = 6 種排列；若牌之間沒有順序相依效果，6 種排列的結果相同，排序就是假選擇。要讓排序成立，至少需要下列之一：(a) 位置條件（「若在第一張/最後一張」）、(b) 承接效果（「下一張牌 +X」「若前一張是攻擊」）、(c) 中途狀態改變（先破盾再打、先位移再範圍攻擊）、(d) 外部時機（敵人在第 2 張後反擊、隊友的效果插入某一格）。
- McGuire 的判準可直接作為測試指標：記錄玩家排序所花時間與是否有「明顯最佳解」；若多數回合 2 秒內排完，表示排序沒有決策含量。
- Programming 遊戲的「混亂」來源是他人行動與場地；在合作版本中可改為「隊友的列與你的列交錯結算」或「敵人 intent 插在列的中間」，讓排序需要與隊友協調——這同時是抗 quarterbacking 的 nuance problem，也是互賴來源。
- 「每回合整列只打一次」意味著回合內沒有反應空間，所有技巧都在排序前；因此資訊預覽（敵人 intent、結算預覽）比一般 deckbuilder 更重要（見第 5 節 Into the Breach 原則）。
- RoboRally 的「傷害塞壞牌進程式」可借用為本專案的受傷/詛咒機制：壞牌佔掉 3 格中的 1 格，並且因為有順序效果，壞牌放哪一格本身成為決策；McGuire 的「把壞指令短路」提示可以提供消耗房間效果來跳過某一格的手段。
- 抽 3 張全打（無棄牌選擇）會使抽牌變異直接等於回合強度；RoboRally 的「抽 9 選 5」提示另一個可測變體：抽 4 排 3，保留一點選擇權。
- （未驗證背景知識）Balatro 的 Joker 由左至右觸發使擺放順序成為乘算建構的一部分；Luck be a Landlord 與 Backpack Hero 以相鄰關係產生 synergy；Space Alert（Vlaada Chvátil）是即時合作 programming，事後結算產生「計畫崩壞」的喜劇效果。這些本次沒有找到可引用來源。

### Gaps
- 沒有找到 Mechs vs. Minions 的設計日誌，也沒有找到 Space Alert、Balatro（LocalThunk）、Luck be a Landlord、Backpack Hero 關於順序/相鄰機制的設計師論述。
- 沒有找到專門分析「合作 programming」設計的文章或演講。
- 「3 格列」這麼短的序列是否足以支撐長期深度，沒有前例資料可引用——屬於必須靠原型回答的問題。

---

## 7. 快速原型方法（如何界定與評估一個機制原型）

### Takeaway
三個來源的共同核心是：原型必須先寫下它要回答的問題、一次只回答一個或少數相關問題、不追求品質、能用紙就用紙、並且及早放棄死路。CMU Experimental Gameplay Project 的經驗是「更多時間 ≠ 更高品質」，而且應先做出可玩的 toy 再加目標。

### Cited Findings

**Jesse Schell《The Art of Game Design》的原型準則（二手課程摘要，非原書逐字）**
- 動手前先清楚寫下原型要回答的問題；沒有任何原型應該試圖回答太多問題；排定風險優先序，聚焦單一問題或少數密切相關的問題。若無法清楚陳述問題，原型會變成「time-wasting boondoggle」。— [Harvey Mudd 課程講義：Game Prototyping](https://www.cs.hmc.edu/~markk/cs181f.f12/supp/zPrototype.htm)
- 忘掉品質：精緻的原型反而會掩蓋真正的問題；原型程式碼本來就是要丟棄的；許多想問的問題用紙本更適合。— [Harvey Mudd 課程講義](https://www.cs.hmc.edu/~markk/cs181f.f12/supp/zPrototype.htm)；[UX Blog: Lessons in Prototyping from Game Design](https://medium.com/theuxblog/lessons-in-prototyping-from-game-design-8752df8daa8b)

**"How to Prototype a Game in Under 7 Days"（Kyle Gray, Kyle Gabler, Shalin Shodhan, Matt Kucic；CMU Experimental Gameplay Project, 2005；一手）**
- 規則：每個遊戲 7 天內、恰好一人、圍繞共同主題完成。— [Game Developer](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 「Enforce Short Development Cycles (More Time != More Quality)」：多數點子一週內可以原型化，額外時間不預測成功。— [Game Developer](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 「Embrace the Possibility of Failure」「Develop in Parallel for Maximum Splatter」：接受失敗；平行做多個原型以分散風險。— [Game Developer](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 「Formal Brainstorming Has a 0% Success Rate」「Simulate in Your Head – Pre-Prototype the Prototype」：正式腦力激盪沒有產出任何遊戲；先在腦中模擬玩家的感受與行為。— [Game Developer](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 「Build the Toy First」「If You Can Get Away With it, Fake it」「Nobody Cares About Your Great Engineering」：先做核心機制的可玩沙盒，再加目標；能假就假。— [Game Developer](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 「Cut Your Losses」「Heavy Theming Will Not Salvage Bad Design」：及早放棄死路；主題包裝救不了壞機制。— [Game Developer](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- 「Complexity is Not Necessary for Fun」「Build Toward a Well Defined Goal」「Make it Juicy!」。— [Game Developer](https://www.gamedeveloper.com/game-platforms/how-to-prototype-a-game-in-under-7-days)
- Raph Koster 的摘要：限制介面、先做只有核心機制的「blue squares」demo、能在紙上原型就在紙上。— [Raph Koster](https://www.raphkoster.com/?p=130)
- Jesper Juul 的保留意見：這麼短的時間容易原型化基本機制與操作，但較難做到「game」本身。— [Jesper Juul](https://www.jesperjuul.net/ludologist/2005/10/29/how-to-prototype-a-game-in-under-7-days/)

**實務案例**
- Into the Breach：清晰度問題只有在交給別人玩時才暴露；難以傳達的功能被砍。— [Game Developer](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)
- Slay the Spire：除了 metrics 伺服器，也透過 Slack 與 Discord 收集測試者回饋（二手摘要）。— [Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- Morgan McGuire 的事後檢討：「I should have chosen a single area of focus instead of two」（同時追玩法創意與強主題導致主題受損）。— [Beyond Control design doc](https://morgan3d.github.io/articles/2020-08-20-beyond-control/index.html)
- Justin Gary 的測試者提問可作為 co-op 原型的單一驗收問題（見第 1 節）。— [Justin Gary](https://justingarydesign.substack.com/p/the-quarterback-problem)

### Inferences
- 建議的「一題一原型」清單（由本筆記各節推導，供選擇）：
  1. 排序是否有決策含量？（紙牌即可：10 張牌 + 3 種敵人 intent；量測排序時間、是否出現明顯最佳解。）
  2. 兩條弧線 + ThreeLeverHub 的樓層，是否讓玩家自發討論分頭/集合？（紙上地圖 + 代幣；量測每回合討論句數、分頭回合比例。）
  3. 支援是否「趕得到但有代價」？（固定地圖，調整捷徑與 AP；量測支援嘗試次數與成功率。）
  4. 攜帶中的戰利品 + 撤離分歧是否產生「再一間」爭論？（量測解封後仍選擇開新房間的次數、撤離時的意見不一致次數。）
  5. 公開的個人目標是否產生個人 vs. 團隊張力而不破壞合作？（量測玩家是否為個人目標讓團隊承擔風險、事後感受。）
- 合作專用的觀察指標（推導，非引文）：table talk 量（每回合發言數、是否單向指揮）、決策歸屬（每個行動是誰提議/誰決定——量化 quarterbacking）、決策時間、救援頻率與成功率、非當前玩家的注意力（是否看手機 = downtime 過長）、失敗後能否說出原因（Zagal Lesson 3、Roguebook）。
- 既有的 HTML demo 適合驗證「整體流程」，但依 Schell 的準則，針對單一機制的問題（特別是 1、2、5）用紙本更快，且紙本自然解決 hot-seat 的隱藏資訊問題，可先分離「機制好不好玩」與「單裝置 UX 可不可行」兩個風險。
- Juul 的保留意見適用：一週原型能驗證機制手感，但「整局是否有重玩動機」需要較長的整合測試，不應期待單題原型回答。

### Gaps
- Tracy Fullerton《Game Design Workshop》（playcentric design、紙上原型、playtest 流程）本次沒有取得可引用的線上來源。
- Daniel Cook（Lost Garden）的原型相關文章本次未檢索到。
- Schell 的準則僅有二手摘要；「Rule of the Loop」一詞未能在搜尋中證實。
- 沒有找到 Subset Games 或 Mega Crit 明確描述其原型流程/時程的來源。
- 合作遊戲 playtest 指標（table talk、救援頻率等）沒有找到既有的正式量表或文獻，上列指標為推導。

---

## 8. Hot-seat / 同裝置與行動裝置的合作考量

### Takeaway
針對 hot-seat UX 的專門設計文獻幾乎找不到；可引用的只有：共享螢幕的核心難題是公私資訊整合、回合交接需要遮蔽畫面的確認步驟、以及把私密資訊移到第二通道（如手機）是業界主流解法。對本專案而言，這意味著任何依賴隱藏資訊的機制（traitor、秘密目標、Leacock 的策略一）成本都很高。

### Cited Findings
- 共享顯示介面的三大設計挑戰：整合公開與私密資訊的存取、管理顯示元素、調節群體動態。— [Microsoft Research 論文](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/10/merrie_ds_cameraready.pdf)
- Hot-seat 的具體修補：回合之間需要一個空白過場畫面，下一位玩家確認就緒後才顯示版面，以免看到前一位玩家的狀態（Songs of Conquest 的玩家功能請求）。— [Songs of Conquest feature request](https://songsofconquest.featureupvote.com/suggestions/301088/local-hotseat-multiplayer-needs-a-transition-screen-to-stop-players-seeing-each-)
- 把私密資訊導向另一通道：Jackbox 以每位玩家的手機作為控制器、共享資訊放在共同螢幕。— [Built In: Jackbox design principles](https://builtin.com/articles/jackbox-games-design-party-pack)
- 研究性案例：非對稱資訊的直播遊戲曾用秘密頻道把隱藏資訊送給特定玩家。— [Glickman et al., 2018](https://josephseering.github.io/papers/Glickman_etal_2018_Design_Challenges.pdf)
- Hotseat 的定義與歷史概述。— [Wikipedia: Hotseat](https://en.wikipedia.org/wiki/Hotseat_(multiplayer_mode))
- 輪流行動在多人同時有事可做時令人厭煩；讓互不干擾的行動同時進行可以緩解。— [Beyond Control design doc](https://morgan3d.github.io/articles/2020-08-20-beyond-control/index.html)
- Leacock 承認合作遊戲中的隱藏資訊可能顯得人工化。— [Derek Bruff, 2023](https://derekbruff.org/2023/04/14/alpha-players-and-in-class-group-work)

### Inferences
- 單裝置上，公開資訊是預設狀態，因此應把設計建立在「全公開仍然有趣」的機制上（nuance/wicked problems、非對稱角色、交換式互賴、公開個人目標），把隱藏資訊視為昂貴的例外。
- 若仍要少量隱藏資訊，成本最低的形式是「一次性、短、可記憶」的資訊（例如開局看一張個人目標卡），而非需要持續查閱的私人手牌；每次查閱都需要「其他人轉頭 + 確認畫面」，會直接增加 downtime。
- Hot-seat 有一個相對於線上合作的優勢：所有人看同一個畫面、面對面交談，table talk 成本為零——有利於 nuance problem 的討論，但也使 quarterbacking 更容易（alpha player 甚至可以直接伸手操作）。可測試的對策：只有當前玩家能確認行動、UI 明確顯示「現在是誰的決定」、以及先讓當前玩家鎖定排序再開放討論。
- 3 AP + 一列牌的回合若每人超過約 1 分鐘，3 人局的等待就是 2 分鐘；可借 McGuire 的做法，把不互相干擾的階段（例如各自排牌）改為依序快速輸入後一起結算，或讓非當前玩家有預先規劃可做（公開的下一手抽牌預覽）。
- 單局長度：沒有來源給出數字；以桌遊 Nemesis 90-180 分鐘被批評過長為反面參考，hot-seat 行動裝置的單局應明顯更短，並在樓層之間設自然停止點（呼應 COGconnected 的「natural stopping points」）。

### Gaps
- 沒有找到 pass-and-play / hot-seat 的專門 UX 指南或設計師文章（例如數位版桌遊 Through the Ages、Root、Gloomhaven 數位版的 hot-seat 設計說明）。
- 沒有找到行動裝置合作遊戲單局長度的數據或建議值。
- 沒有找到在單一共享螢幕上成功實作 hidden traitor 的案例分析。
- 中文（繁/簡）設計文章本次沒有檢索到可引用者；若需要，建議後續以「合作遊戲 指揮官問題」「山中小屋 設計 分析」「殺戮尖塔 設計 訪談」等關鍵字在機核、indienova、巴哈姆特補查。
