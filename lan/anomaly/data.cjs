// WitchQuest Anomaly 0.1 LAN｜資料表
// 數值來源：WitchQuest_Anomaly.xlsx（設計草案）。這裡只收錄本試玩版已實作的項目。
// 所有效果都是設計提案，改動時請同步 docs/WitchQuest_Anomaly_LAN.md。

// 規則開關（決策簿中「待確認」的項目）。預設採交接文件目前的提案。
const DEFAULT_RULES = {
  // R17 穿越隊友：同一路徑可經過隊友，不能停在隊友格。false 則隊友完全擋路。
  passThroughAllies: true,
  // R18 施法上限：每個牌位每輪只能施放一次；重抽只替換未使用牌位。
  rerollUsedSlots: false,
  // R18 每輪單張重抽次數上限（null 為只受 Cost 限制）。
  rerollLimitPerRound: null,
  // 施法前要先按「確定這三張」；確定後本輪不能再重抽。false 則隨時可施放、可重抽未用牌位。
  confirmHand: true,
  // 點名：全隊安定房數（不含玄關）達到這個數字後才開始，而且只點已安定的異常房。
  callMinSettled: 3,
  // R21 終局："instant" 擊敗守燈夫人立即勝利；"evacuate" 擊敗後全員回到玄關才勝利。
  bossWin: "instant",
  // R21 神祕值 105 暫判失敗。
  collapseAt: 105,
  // R15 起始數值
  startHp: 24,
  movePerRound: 5,
  costPerRound: 3,
  // 宅邸大小：5×4 格房間，含玄關、王房、4 間異常房，普通房 14 間（設計書每層 18～21 間）。
  mansionCols: 5,
  mansionRows: 4
};

const CLASSES = {
  witch: { name: "魔女", weapon: "WP01", deck: ["C-01", "C-01", "C-01", "C-01", "C-02", "C-02", "C-02", "C-02", "W-01", "W-02"] },
  sorcerer: { name: "術士", weapon: "WP05", deck: ["C-01", "C-01", "C-01", "C-01", "C-02", "C-02", "C-02", "C-02", "T-01", "T-02"] },
  miko: { name: "巫女", weapon: "WP09", deck: ["C-01", "C-01", "C-01", "C-01", "C-02", "C-02", "C-02", "C-02", "M-01", "M-02"] }
};

// target: line（直線，打第一個單位或家具）、self、tile（地格）、enemy（同房指定敵）、ally（指定友）、cross（地格十字）
const CARDS = {
  "C-01": { name: "魔力放出", cls: null, rarity: "起始", target: "line", range: 5, attack: true, text: "直線 5，造成 4 魔傷。" },
  "C-02": { name: "結界術", cls: null, rarity: "起始", target: "self", attack: false, text: "自己得 3 盾。" },
  "W-01": { name: "火球術", cls: "witch", rarity: "起始", target: "tile", range: 5, attack: true, text: "選一格（距離 5 內已揭露），下輪初對該格造成 10 魔傷。" },
  "W-02": { name: "增幅詠唱", cls: "witch", rarity: "起始", target: "self", attack: false, text: "本輪後續主動卷軸的傷害、盾與治療 ×1.5（最高 ×2），不回溯。" },
  "T-01": { name: "引爆符", cls: "sorcerer", rarity: "起始", target: "enemy", range: 4, attack: true, text: "同房 4 格內敵人：引爆全部符，每枚 5 魔傷。存活再貼 1 符。" },
  "T-02": { name: "虛弱符", cls: "sorcerer", rarity: "起始", target: "enemy", range: 4, attack: true, text: "同房 4 格內敵人：先給 1 層虛弱，再貼 1 符（依原符數打魔傷）。" },
  "M-01": { name: "式神·紙人", cls: "miko", rarity: "起始", target: "self", attack: false, text: "召喚 1 紙人（最多 3）。下輪起每次輪初自動攻擊同房 4 格內最近敵 1 魔傷。" },
  "M-02": { name: "式神·令", cls: "miko", rarity: "起始", target: "enemy", range: 4, attack: true, text: "同房 4 格內敵人：現有式神依召喚順序各攻擊 1 次（1 魔傷）。" },
  // 掉落用的共用卷軸（P02 書櫃）
  "C-03": { name: "散射彈", cls: null, rarity: "常見", target: "cross", range: 3, attack: true, text: "距離 3 內地格十字範圍，各受 2 物傷（會打家具，不打友軍）。" },
  "C-04": { name: "雙發子彈", cls: null, rarity: "常見", target: "line", range: 5, attack: true, text: "直線 5，依序造成兩段 2 物傷。首段擊破即停。" },
  "C-07": { name: "起手彈", cls: null, rarity: "常見", target: "line", range: 5, attack: true, text: "直線 5，打 3 物傷。本人本輪第 1 次施法改為 5。" },
  "C-08": { name: "接續彈", cls: null, rarity: "常見", target: "line", range: 5, attack: true, text: "直線 5，打 3 物傷。第 2 次施法且本人前一張有實傷，改為 5。" },
  "C-09": { name: "收尾彈", cls: null, rarity: "常見", target: "line", range: 5, attack: true, text: "直線 5，打 3 物傷。本人本輪第 3 次施法改為 5。" },
  "C-10": { name: "護盾彈", cls: null, rarity: "常見", target: "line", range: 4, attack: true, text: "直線 4，打 2 魔傷，自己得 2 盾。" },
  "C-17": { name: "補刀彈", cls: null, rarity: "常見", target: "line", range: 5, attack: true, text: "直線 5，打 3 物傷。目標生命至多 3 時改為 6。" },
  "C-20": { name: "冷卻彈", cls: null, rarity: "常見", target: "line", range: 4, attack: true, text: "直線 4，打 2 魔傷。命中敵人另給 1 層虛弱。" },
  "C-23": { name: "前置結界", cls: null, rarity: "常見", target: "self", attack: false, text: "得 2 盾。本人本輪第 1 次施法改得 4。" },
  "C-26": { name: "掩護結界", cls: null, rarity: "常見", target: "ally", range: 4, attack: false, text: "給距離 4 內友方 3 盾。" },
  "C-31": { name: "急救微光", cls: null, rarity: "少見", target: "ally", range: 3, attack: false, text: "距離 3 內仍可行動的友方回 2 HP。" },
  "C-37": { name: "破影彈", cls: null, rarity: "少見", target: "line", range: 5, attack: true, text: "直線 5，打 4 魔傷。敵人有虛弱時改為 5。" }
};
const LOOT_SCROLLS = { 常見: ["C-01", "C-02", "C-03", "C-04", "C-07", "C-08", "C-09", "C-10", "C-17", "C-20", "C-23", "C-26"], 少見: ["C-31", "C-37"], 稀有: ["C-31", "C-37"] };
const CLASS_SCROLLS = { witch: ["W-01", "W-02"], sorcerer: ["T-01", "T-02"], miko: ["M-01", "M-02"] };

const WEAPONS = {
  WP01: { name: "初階魔女木杖", cls: "witch", rarity: "起始", text: "進入有敵人的房間後，首次單張重抽免費（每房每人一次）。" },
  WP03: { name: "灰釉枝杖", cls: "witch", rarity: "少見", text: "排定蓄發時得 3 盾（每輪一次）。" },
  WP05: { name: "初階術士手套", cls: "sorcerer", rarity: "起始", text: "首次與同房新敵接觸，使無符者帶 1 符（每敵全隊一次）。" },
  WP06: { name: "朱砂半指套", cls: "sorcerer", rarity: "少見", text: "本輪首次成功貼符得 3 盾。" },
  WP07: { name: "灰盒指虎", cls: "sorcerer", rarity: "少見", text: "本輪首次引爆至少 1 符得 4 盾。" },
  WP09: { name: "靈扇", cls: "miko", rarity: "起始", text: "本層第一次召出紙人時，自己得 2 盾。" },
  WP10: { name: "白檀摺扇", cls: "miko", rarity: "少見", text: "有敵人同房時召喚式神，自己得 3 盾（每輪一次）。" },
  WP11: { name: "朝日社扇", cls: "miko", rarity: "少見", text: "紙人每輪首次輪初自動攻擊額外打 2 魔傷。" }
};

// use: self / ally(range) / enemy(range) / tile(range) / furniture(range) / search(range) / lamp
const ITEMS = {
  IT01: { name: "撬棍", rarity: "常見", cost: 1, use: "furniture", range: 1, text: "對相鄰家具造成 4 物傷。" },
  IT02: { name: "暖葉", rarity: "常見", cost: 2, use: "self", text: "回 4 HP。" },
  IT03: { name: "應急繃帶", rarity: "常見", cost: 0, use: "ally", range: 1, text: "相鄰友方或自己回 3 HP。" },
  IT04: { name: "護身藥", rarity: "少見", cost: 0, use: "self", text: "得 6 盾。" },
  IT06: { name: "銀鹽罐", rarity: "少見", cost: 0, use: "tile", range: 3, text: "距離 3 內地格十字範圍各 3 魔傷，會破壞家具。" },
  IT07: { name: "閃光墨瓶", rarity: "常見", cost: 0, use: "enemy", range: 3, text: "敵人 1 層虛弱，自己得 2 盾。" },
  IT08: { name: "退魔鐵釘", rarity: "常見", cost: 0, use: "enemy", range: 3, text: "對敵人打 2 物傷。" },
  IT09: { name: "備用彈匣", rarity: "少見", cost: 0, use: "self", text: "本輪下次單張重抽免費，不能換掉已用位置。" },
  IT11: { name: "止血粉", rarity: "常見", cost: 0, use: "self", text: "事先使用。本輪首次受傷後仍能行動時回 3 HP。" },
  IT12: { name: "強心藥", rarity: "稀有", cost: 0, use: "ally", range: 2, text: "距離 2 內存活友方回 6 HP。" },
  IT13: { name: "長柄鉤", rarity: "少見", cost: 1, use: "search", range: 3, text: "遠距翻找直線 3 內一件可搜尋家具。" },
  IT15: { name: "長柄小鏟", rarity: "常見", cost: 1, use: "search", range: 1, text: "翻找相鄰一處。抽到消耗品時回 1 HP。" },
  IT16: { name: "防咬手套", rarity: "常見", cost: 1, use: "search", range: 1, text: "翻找相鄰一處，且得 2 盾。" },
  IT20: { name: "引路粉末", rarity: "常見", cost: 1, use: "self", text: "本輪額外 2 步。" },
  IT21: { name: "搜救號角", rarity: "稀有", cost: 2, use: "downed", range: 3, text: "救起距離 3 內同房倒地友方至 3 HP，當輪不追加行動。" },
  IT26: { name: "替芯燭", rarity: "少見", cost: 1, use: "lamp", range: 1, text: "完成一次相鄰點燈互動並給自己 2 盾。" },
  IT28: { name: "玻璃罩", rarity: "少見", cost: 1, use: "furniture", range: 1, text: "本輪免除相鄰容器下一段範圍傷害。" },
  // 任務物（不能使用）
  Q_BOWL: { name: "空碗", rarity: "任務", quest: true, text: "放回奶奶的桌面。" },
  Q_DOLL: { name: "玩偶", rarity: "任務", quest: true, text: "放回小椅子上。" },
  Q_TOY: { name: "玩具", rarity: "任務", quest: true, text: "帶回「等人陪的玩偶」房交付委託。" },
  Q_PAGE: { name: "散頁", rarity: "任務", quest: true, text: "放回「睡在書頁裡的人」的書架。" },
  Q_UMBRELLA: { name: "濕傘", rarity: "任務", quest: true, text: "放回「借傘的小孩」的傘架。" },
  Q_CUTLERY: { name: "餐具", rarity: "任務", quest: true, text: "還給「永遠空盤的侍者」。" }
};
const CONSUMABLES = Object.keys(ITEMS).filter(id => !ITEMS[id].quest);

const RELICS = {
  RL01: { name: "護門扣", rarity: "常見", text: "首次進入本層任一未安定的危險房後得 3 盾（每層一次）。" },
  RL02: { name: "乾糧袋", rarity: "常見", text: "首次發現友善房回 3 HP（每層一次）。" },
  RL06: { name: "門房的小鑰匙", rarity: "常見", text: "跨已知開門退還 1 步（每輪一次）。" },
  RL09: { name: "失物牌", rarity: "常見", text: "翻到消耗品時回 1 HP（每輪一次）。" },
  RL11: { name: "小銀匙", rarity: "常見", text: "自身用道具回復 HP 時多回 1（每輪一次）。" },
  RL12: { name: "濕火柴", rarity: "常見", text: "自己點亮機關後得 1 結界（每房一次）。" },
  RL03: { name: "黑蠟印戒", rarity: "少見", text: "成功引爆得 2 盾（每輪一次）。" },
  RL04: { name: "守門鈴", rarity: "少見", text: "召出紙人得 2 盾（每輪一次）。" },
  RL07: { name: "凹面鏡", rarity: "少見", text: "穿過門的直線卷軸對敵人加 1 傷（每輪一次）。" },
  RL23: { name: "空酒杯", rarity: "稀有", text: "第一次降至半血且未倒地，獲 3 結界（每層一次）。" },
  RL24: { name: "醫生的胸針", rarity: "稀有", text: "本人救起隊友時，對方多回 3 HP（每層一次）。" }
};

// 家具：pool 為掉落池；kind: container / cover / lamp / rack / lantern
const FURNITURE = {
  F01: { name: "抽屜櫃", hint: "一枚舊銅把手", kind: "container", hp: 4, pool: "P01" },
  F02: { name: "書櫃", hint: "露出一截書籤", kind: "container", hp: 6, pool: "P02" },
  F03: { name: "武器架", hint: "金屬架有職業紋章", kind: "container", hp: 6, pool: "P03" },
  F04: { name: "上鎖的寶箱", hint: "雙鎖扣與銀邊", kind: "container", hp: 5, pool: "P04" },
  F05: { name: "異常收藏櫃", hint: "把手會眨眼", kind: "container", hp: 5, pool: "P05" },
  F06: { name: "藥櫃", hint: "白布條與藥瓶", kind: "container", hp: 4, pool: "P06" },
  F07: { name: "衣櫥", hint: "高櫃且無把手", kind: "cover", hp: 8 },
  F08: { name: "矮木桌", hint: "有輪子與橫木", kind: "cover", hp: 5 },
  F09: { name: "壁燈", hint: "亮邊燭芯", kind: "lamp", hp: 3, necessary: true },
  F11: { name: "歸位架", hint: "浮雕缺口", kind: "rack", hp: 5, necessary: true },
  F12: { name: "房主信物", hint: "與房主同紋的底座", kind: "token", hp: 4, necessary: true },
  F15: { name: "守燈提燈", hint: "玻璃裡倒映王的手", kind: "lantern", hp: 8 }
};

const ENEMIES = {
  E01: { name: "圍裙鼠", hp: 6, pdef: 0, mdef: 0, steps: 3, pick: "nearest", attack: { shape: "adjacent", dmg: 2, type: "phys" } },
  E03: { name: "書頁蟲", hp: 5, pdef: 0, mdef: 1, steps: 3, pick: "lastCaster", attack: { shape: "tile", range: 3, dmg: 3, type: "mag" } },
  E05: { name: "齒輪雀", hp: 7, pdef: 1, mdef: 0, steps: 3, pick: "farthest", attack: { shape: "line", range: 4, dmg: 3, type: "phys" } },
  E06: { name: "花盆蟹", hp: 8, pdef: 2, mdef: 0, steps: 1, pick: "nearest", attack: { shape: "adjacent", dmg: 3, type: "phys" } },
  E09: { name: "醒來的病人", hp: 9, pdef: 0, mdef: 1, steps: 2, pick: "lowestHp", attack: { shape: "line", range: 3, dmg: 3, type: "mag", lifesteal: 1 } },
  E11: { name: "摺臉玩偶", hp: 8, pdef: 0, mdef: 1, steps: 3, pick: "loneliest", attack: { shape: "line", range: 4, dmg: 3, type: "mag" } },
  E12: { name: "空盤侍者", hp: 9, pdef: 1, mdef: 0, steps: 3, pick: "lastItem", attack: { shape: "line", range: 4, dmg: 4, type: "phys" } },
  E15: { name: "守夜影", hp: 12, pdef: 1, mdef: 1, steps: 2, pick: "nearest", attack: { shape: "adjacent", dmg: 3, type: "mag" } },
  E16: { name: "鏡客", hp: 11, pdef: 0, mdef: 2, steps: 3, pick: "lastCaster", attack: { shape: "tile", range: 3, dmg: 3, type: "mag" } },
  SHADE: { name: "敵影", hp: 6, pdef: 0, mdef: 0, steps: 3, pick: "nearest", attack: { shape: "adjacent", dmg: 2, type: "mag" } },
  E17: { name: "執刀助手", hp: 14, pdef: 1, mdef: 0, steps: 3, pick: "lowestHp", attack: { shape: "line", range: 2, dmg: 5, type: "phys" } },
  // 緋紅四階考驗（HP 依人數換算，見 engine）
  OR01: { name: "飢餓的盤子", trial: true, hpPer: 6, pdef: 0, mdef: 0, steps: 2, pick: "nearest", attack: { shape: "adjacent", dmg: 3, type: "phys" } },
  OR02: { name: "送餐車", trial: true, hpPer: 12, pdef: 1, mdef: 0, steps: 3, pick: "nearest", attack: { shape: "adjacent", dmg: 3, type: "phys" } },
  OR03: { name: "入席的賓客", trial: true, hpPer: 21, pdef: 0, mdef: 1, steps: 2, pick: "nearest", attack: { shape: "adjacent", dmg: 4, type: "phys" } },
  OR04: { name: "胃囊", trial: true, hpPer: 34, pdef: 0, mdef: 0, steps: 0, pick: "nearest", attack: { shape: "room", dmg: 5, type: "phys" } },
  BOSS: { name: "守燈夫人", boss: true, hpPer: 49, pdef: 0, mdef: 0, steps: 2, pick: "nearest" }
};

const ANOMALY_ROOMS = {
  RM01: {
    owner: "等你回家的奶奶", danger: "I", friendly: true,
    hint: "碗裡的湯還熱著，門上卻積了十年的灰。",
    settle: "把空碗放回桌面（拾起房內的空碗，到歸位架互動）。",
    mech: { type: "rack", item: "Q_BOWL", need: 1 }, minion: "E01", startEnemies: [],
    service: "同房玩家各回 3 HP。", taboo: null,
    rollcall: "坐下陪她喝湯", overdue: "湯冷了，本房用餐服務失效。",
    quest: { id: "Q01", text: "隊伍用掉兩件補給。", need: 2, pool: "P07" },
    furniture: ["F01", "F06"]
  },
  RM09: {
    owner: "替你留床的人", danger: "III",
    hint: "病歷表的最後一頁已經簽上了你的名字。",
    settle: "分別點亮兩床燈具。",
    mech: { type: "lamps", need: 2 }, minion: "E09", startEnemies: ["E09"],
    service: "回 6 HP；若同房有倒地隊友，改為救起至 4 HP。",
    taboo: { init: 14, text: "全隊每實損 1 HP，計數 -1。" },
    rollcall: "檢查床頭燈", overdue: "再進房時兩床旁各出一名病人。",
    quest: { id: "Q09", text: "全隊累計實損 12 HP。", need: 12, pool: "P06" },
    furniture: ["F06", "F02", "F08"]
  },
  RM11: {
    owner: "等人陪的玩偶", danger: "III",
    hint: "桌邊那張小椅子，剛好夠你坐下。",
    settle: "把兩個玩偶放回椅子（拾起房內玩偶，到歸位架互動）。",
    mech: { type: "rack", item: "Q_DOLL", need: 2 }, minion: "E11", startEnemies: ["E11"],
    service: "使用者得一個玻璃罩（IT28）。",
    taboo: { init: 3, text: "輪末房內沒有玩家時計數 -1；未歸零前有人在場則回滿。" },
    rollcall: "在桌邊陪玩", overdue: "玩偶出逃到相鄰已知房。",
    quest: { id: "Q11", text: "找回兩件分散在已知房的玩具並帶回。", need: 2, pool: "P07" },
    furniture: ["F01", "F04", "F07"]
  },
  RM17: {
    owner: "沒有結束的手術", danger: "IV",
    hint: "手術室外的紅燈從來沒有暗過。",
    settle: "熄兩盞無影燈，並壓制執刀助手。",
    mech: { type: "lamps", need: 2 }, minion: "E17", startEnemies: ["E17"],
    service: "指定同房玩家回滿 HP。",
    taboo: { init: 3, text: "玩家單次受到至少 4 實傷，計數 -1。" },
    rollcall: "重新接通照明", overdue: "助手出逃，沿已知路徑尋找傷者。",
    quest: { id: "Q17", text: "三輪內完成兩次有效治療。", need: 2, pool: "P08" },
    furniture: ["F04", "F05", "F06"]
  },
  RM03: {
    owner: "睡在書頁裡的人", danger: "I", friendly: true,
    hint: "每翻過一頁，遠處都有人打了個呵欠。",
    settle: "歸還散頁兩張（拾起房內散頁，到歸位架互動）。",
    mech: { type: "rack", item: "Q_PAGE", need: 2 }, minion: "E03", startEnemies: [],
    service: "使用者獲得一張共用常見卷軸。", taboo: null,
    rollcall: "闔上書本", overdue: "本層書櫃休眠兩輪，不能翻找。",
    quest: { id: "Q03", text: "累積揭露 3 間新房。", need: 3, pool: "P02" },
    furniture: ["F02", "F02"]
  },
  RM04: {
    owner: "借傘的小孩", danger: "I", friendly: true,
    hint: "這間屋子的雨只下在傘裡。",
    settle: "將濕傘放回架上（拾起房內濕傘，到歸位架互動）。",
    mech: { type: "rack", item: "Q_UMBRELLA", need: 1 }, minion: "E01", startEnemies: [],
    service: "指定同房玩家得 2 結界。", serviceTarget: true, taboo: null,
    rollcall: "收起屋內的傘", overdue: "失去一次借傘機會（服務失效）。",
    quest: { id: "Q04", text: "由兩名不同玩家走進這間房。", need: 2, pool: "P07" },
    furniture: ["F01", "F08"]
  },
  RM05: {
    owner: "替月亮修錶的人", danger: "II",
    hint: "這裡的秒針每走一步就會回頭。",
    settle: "撥動兩支指針（與兩個房主信物各互動一次），並清除房內敵人。",
    mech: { type: "tokens", need: 2 }, minion: "E05", startEnemies: ["E05"],
    service: "本輪每位玩家各得 1 次免費單張重抽。", taboo: null,
    rollcall: "上緊發條", overdue: "錶停兩輪：本房服務暫停。",
    quest: { id: "Q05", text: "承接後再安定兩間房。", need: 2, pool: "P07" },
    furniture: ["F01", "F03"]
  },
  RM12: {
    owner: "永遠空盤的侍者", danger: "III",
    hint: "銀盤裡只剩下你剛才吃過的東西。",
    settle: "歸還兩套餐具（拾起房內餐具，到歸位架互動），並清除房內敵人。",
    mech: { type: "rack", item: "Q_CUTLERY", need: 2 }, minion: "E12", startEnemies: ["E12"],
    service: "同房玩家各回 4 HP。",
    taboo: { init: 3, text: "全隊每消耗一件普通道具，計數 -1。" },
    rollcall: "交回空盤", overdue: "再進入時須交出一件消耗品，否則侍者襲擊。",
    quest: { id: "Q12", text: "承接後累積消耗兩件道具。", need: 2, pool: "P04" },
    furniture: ["F06", "F04", "F08"]
  },
  RM15: {
    owner: "為死者點燈的人", danger: "IV",
    hint: "每一個熄滅的名字都曾被你念過。",
    settle: "點亮兩盞祭燈，並擊退守夜影。",
    mech: { type: "lamps", need: 2 }, minion: "E15", startEnemies: ["E15"],
    service: "使用者得 3 結界。",
    taboo: { init: 5, text: "全隊每擊殺一名敵人，計數 -1。" },
    rollcall: "重點祭燈", overdue: "再進房時召回兩個敵影。",
    quest: { id: "Q15", text: "承接後再擊殺 3 名敵人。", need: 3, pool: "P04" },
    furniture: ["F04", "F07", "F02"]
  },
  RM16: {
    owner: "照不出來的客人", danger: "IV",
    hint: "鏡中人比你早一秒轉身。",
    settle: "把兩面鏡子調成背對（與兩個房主信物各互動一次），並清除房內敵人。",
    mech: { type: "tokens", need: 2 }, minion: "E16", startEnemies: ["E16"],
    service: "使用者獲得一張本職卷軸。",
    taboo: { init: 3, text: "玩家本輪第 3 次施法是攻擊卷軸時，計數 -1。" },
    rollcall: "遮住鏡面", overdue: "再進房時生成鏡客。",
    quest: { id: "Q16", text: "兩次讓第三張卷軸命中敵人。", need: 2, pool: "P04" },
    furniture: ["F05", "F07"]
  }
};

const NORMAL_ROOM_NAMES = ["走廊盡頭的小廳", "儲藏室", "舊書房", "洗衣間", "傭人房", "溫室", "工坊", "會客室", "餐具間", "閣樓樓梯間", "空臥室", "樂器室", "地圖室", "茶水間", "掛畫走道", "兒童房", "暖爐間", "縫紉室"];
const NORMAL_HINTS = ["門縫透出一點舊蠟的味道。", "裡面傳來抽屜被拉開又關上的聲音。", "地毯上有一道拖行的痕跡。", "門把是溫的。", "有人在裡面輕輕數數。", "一陣風從門下吹出，帶著灰塵。", "門上貼著一張沒寫完的便條。", "牆後的鐘慢了半拍。"];
const LAYOUTS = ["薔薇庭院", "沉默雙翼", "永夜之家", "雙井迴廊", "三叉別館", "折尺長宅", "棋盤內院", "連橋雙院", "風車館"];

// 掉落池（掉落池.csv），只抽本版已實作的品項。
const POOLS = {
  P01: [["consumable", "常見", 75], ["consumable", "少見", 25]],
  P02: [["scroll", "常見", 65], ["scroll", "少見", 30], ["scroll", "稀有", 5]],
  P03: [["weapon", "少見", 100]],
  P04: [["consumable", "稀有", 30], ["scroll", "稀有", 40], ["relic", "少見", 30]],
  P05: [["relic", "少見", 60], ["relic", "稀有", 40]],
  P06: [["fixed", "IT02", 20], ["fixed", "IT03", 20], ["fixed", "IT11", 20], ["fixed", "IT04", 30], ["fixed", "IT12", 10]],
  P07: [["relic", "常見", 75], ["relic", "少見", 25]],
  P08: [["relic", "稀有", 60], ["weapon", "少見", 40]]
};

// 事件時間軸（方案 C）。點名或異變的 A／B／C 組每局洗牌。
const TRIALS = [
  { at: 15, id: "OR01", stage: "黎明", name: "餐前點心" },
  { at: 35, id: "OR02", stage: "正午", name: "第二道菜" },
  { at: 55, id: "OR03", stage: "黃昏", name: "請各位賓客入席" },
  { at: 82, id: "OR04", stage: "午夜", name: "今晚，宅邸是主菜" }
];
const CALL_GROUPS = [{ at: [10, 25], count: 1 }, { at: [30, 45], count: 2 }, { at: [50, 65], count: 3 }];

const MUTATIONS = {
  EV01: { name: "熄燈時間", rounds: 2, text: "移動力由 5 變 4。" },
  EV03: { name: "歇業時間", rounds: 2, text: "暫停已安定房的服務。" },
  EV06: { name: "燭火搖曳", rounds: 1, text: "直線卷軸射程 -1（最低 1）。" }
};

module.exports = {
  DEFAULT_RULES, CLASSES, CARDS, LOOT_SCROLLS, CLASS_SCROLLS, WEAPONS, ITEMS, CONSUMABLES, RELICS,
  FURNITURE, ENEMIES, ANOMALY_ROOMS, NORMAL_ROOM_NAMES, NORMAL_HINTS, LAYOUTS, POOLS, TRIALS, CALL_GROUPS, MUTATIONS
};
