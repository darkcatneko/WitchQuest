// 對照 WitchQuest_Anomaly.xlsx「驗收案例」的自動測試。執行：node --test lan/anomaly/test/
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { createGame } = require("../engine.cjs");
const { botGame } = require("./bot.cjs");

let counter = 0;
function setup(roster = ["witch", "sorcerer", "miko"], rules = {}, seed = 7) {
  const game = createGame({ seed, players: roster.map((cls, i) => ({ name: "ABCD"[i], cls })), rules });
  const g = game.state, T = game._test;
  const send = (seat, type, args = {}, id = "t" + (++counter)) => game.command(seat, { game: g.gameId, round: g.round, id, type, args });
  // 清出一間沒有家具和敵人的普通房，方便擺陣
  const arena = g.rooms.find(r => r.kind === "normal");
  g.furniture = g.furniture.filter(f => f.room !== arena.id);
  g.enemies = g.enemies.filter(e => g.roomAt[e.tile] !== arena.id);
  arena.status = "revealed";
  const at = (x, y) => T.I(arena.x0 + x, arena.y0 + y);
  const place = (seat, x, y) => { g.players[seat].tile = at(x, y); };
  const enemy = (type, x, y, extra = {}) => T.spawnEnemy(type, at(x, y), { leash: arena.id, ...extra });
  const hand = (seat, cards) => { g.players[seat].hand = cards.map(card => ({ card, used: false })); g.players[seat].confirmed = true; };
  return { game, g, T, send, arena, at, place, enemy, hand };
}

test("QA01 搶格：後到者不移動也不扣步數", () => {
  const { g, send, place, at } = setup();
  place(0, 0, 3); place(1, 4, 3);
  const target = at(2, 3);
  assert.equal(send(1, "move", { tile: target }).ok, true);
  const before = g.players[0].move;
  const res = send(0, "move", { tile: target });
  assert.equal(res.ok, false);
  assert.equal(g.players[0].tile, at(0, 3));
  assert.equal(g.players[0].move, before);
});

test("QA02 通過同伴：步數不足時整段拒絕，不能停在同伴格", () => {
  const { g, send, place, at } = setup();
  place(0, 0, 3); place(1, 1, 3);
  g.players[0].move = 1;
  assert.equal(send(0, "move", { tile: at(2, 3) }).ok, false);
  assert.equal(send(0, "move", { tile: at(1, 3) }).ok, false);
  g.players[0].move = 2;
  assert.equal(send(0, "move", { tile: at(2, 3) }).ok, true, "R17 預設可穿過隊友");
});

test("R17 關閉時隊友擋路", () => {
  const { g, send, place, at } = setup(["witch", "sorcerer"], { passThroughAllies: false });
  place(0, 0, 0); place(1, 1, 0);
  g.players[0].move = 2;
  // 繞路需要 4 步以上
  assert.equal(send(0, "move", { tile: at(2, 0) }).ok, false);
});

test("QA03 全員結束才進敵方階段，只結算一次", () => {
  const { g, send } = setup();
  const round = g.round;
  send(0, "end"); send(1, "end");
  assert.equal(g.round, round);
  send(2, "end");
  assert.equal(g.round, round + 1);
});

test("QA04 同物互斥：A 持鎖時 B 翻找失敗且不扣點", () => {
  const { g, send, place, at, game } = setup();
  place(0, 2, 3); place(1, 4, 3);
  const f = { id: 9001, type: "F01", tile: at(3, 3), room: g.roomAt[at(3, 3)], hp: 4, maxHp: 4, searched: false, gen: 0, lockBy: null, destroyed: false, lit: false };
  g.furniture.push(f);
  assert.equal(send(0, "lock", { furniture: f.id }).ok, true);
  const res = send(1, "search", { furniture: f.id });
  assert.equal(res.ok, false);
  assert.match(res.error, /使用中/);
  assert.equal(g.players[1].cost, 3);
  assert.equal(game.view(1).furniture.find(x => x.id === f.id).lockBy, 0);
});

test("QA05 斷線重送：相同指令只結算一次", () => {
  const { g, send, place, at } = setup();
  place(0, 2, 3);
  const f = { id: 9002, type: "F06", tile: at(3, 3), room: g.roomAt[at(3, 3)], hp: 4, maxHp: 4, searched: false, gen: 0, lockBy: null, destroyed: false, lit: false };
  g.furniture.push(f);
  const bag = g.players[0].bag.length, mystery = g.mystery;
  const first = send(0, "search", { furniture: f.id }, "same-id");
  const again = send(0, "search", { furniture: f.id }, "same-id");
  assert.equal(first.ok, true);
  assert.equal(again.ok, true);
  assert.equal(again.duplicate, true);
  assert.equal(g.players[0].bag.length, bag + 1);
  assert.equal(g.players[0].cost, 2);
  assert.equal(g.mystery, mystery + 1);
  // 不同玩家相同流水號不會互相吞掉
  assert.equal(send(1, "end", {}, "same-id").duplicate, undefined);
});

test("QA06 A、B、A：B 不改寫 A 的前一張", () => {
  const { g, send, place, enemy, at, hand } = setup();
  place(0, 0, 3); place(1, 0, 5);
  const e = enemy("E06", 4, 3, { pdef: 0, mdef: 0, hp: 30, maxHp: 30 });
  hand(0, ["C-01", "C-08", "C-02"]); hand(1, ["C-02", "C-02", "C-02"]);
  send(0, "cast", { slot: 0, tile: at(4, 3) });
  send(1, "cast", { slot: 0 });
  send(0, "cast", { slot: 1, tile: at(4, 3) });
  const mine = g.castLog.filter(c => c.player === 0);
  assert.deepEqual(mine.map(c => c.dmg), [4, 5]);
  assert.equal(e.hp, 21);
});

test("QA07 第三張先用：牌位 3 的收尾彈作為第 1 次施法只打 3", () => {
  const { g, send, place, enemy, at, hand } = setup();
  place(0, 0, 3);
  enemy("E01", 4, 3, { hp: 30, maxHp: 30 });
  hand(0, ["C-02", "C-02", "C-09"]);
  send(0, "cast", { slot: 2, tile: at(4, 3) });
  assert.equal(g.castLog.at(-1).dmg, 3);
  assert.equal(g.castLog.at(-1).seq, 1);
});

test("QA08 增幅無回溯：火球維持 10，普攻 6", () => {
  const { g, send, place, enemy, at, hand } = setup();
  place(0, 0, 3);
  const e = enemy("E01", 4, 3, { hp: 40, maxHp: 40, steps: 0 });
  hand(0, ["W-01", "W-02", "C-01"]);
  send(0, "cast", { slot: 0, tile: at(4, 3) });
  send(0, "cast", { slot: 1 });
  send(0, "cast", { slot: 2, tile: at(4, 3) });
  assert.equal(g.castLog.at(-1).dmg, 6);
  assert.equal(e.hp, 34);
  e.intent = null;
  const moveBackup = require("../data.cjs").ENEMIES.E01.steps;
  require("../data.cjs").ENEMIES.E01.steps = 0;
  send(0, "end"); send(1, "end"); send(2, "end");
  require("../data.cjs").ENEMIES.E01.steps = moveBackup;
  assert.equal(e.hp, 24, "火球在下輪初打原格 10");
  assert.equal(g.castLog.filter(c => c.round === g.round).length, 0, "蓄發不占新一輪施法序號");
});

test("QA09 改變落點：火球打原格，原目標離開會落空", () => {
  const { g, send, place, enemy, at, hand } = setup();
  place(0, 0, 3);
  const e = enemy("E01", 4, 3, { hp: 30, maxHp: 30 });
  hand(0, ["W-01", "C-02", "C-02"]);
  send(0, "cast", { slot: 0, tile: at(4, 4) });
  e.intent = null;
  e.tile = at(4, 4);
  const steps = require("../data.cjs").ENEMIES.E01.steps;
  require("../data.cjs").ENEMIES.E01.steps = 0;
  send(0, "end"); send(1, "end"); send(2, "end");
  require("../data.cjs").ENEMIES.E01.steps = steps;
  assert.equal(e.hp, 20);
});

test("QA10 共享符：A 虛弱符、B 引爆符共 11 傷，存活留 1 符", () => {
  const { g, send, place, enemy, hand } = setup(["sorcerer", "sorcerer"]);
  place(0, 0, 3); place(1, 0, 4);
  const e = enemy("E06", 3, 3, { hp: 30, maxHp: 30, pdef: 0, mdef: 0 });
  e.sigils = 1;
  hand(0, ["T-02", "C-02", "C-02"]); hand(1, ["T-01", "C-02", "C-02"]);
  send(0, "cast", { slot: 0, enemy: e.id });
  send(1, "cast", { slot: 0, enemy: e.id });
  assert.equal(30 - e.hp, 11);
  assert.equal(e.sigils, 1);
  assert.equal(e.weak, 1);
});

test("QA11 空場召喚：當輪不自動攻擊，可受令", () => {
  const { g, send, place, enemy, hand } = setup(["miko", "witch"]);
  place(0, 0, 3);
  hand(0, ["M-01", "M-02", "C-02"]);
  assert.equal(send(0, "cast", { slot: 0 }).ok, true);
  const e = enemy("E01", 2, 3, { hp: 20, maxHp: 20 });
  assert.equal(send(0, "cast", { slot: 1, enemy: e.id }).ok, true);
  assert.equal(e.hp, 19);
});

test("QA12 同輪重抽：已施放位置不能重抽，Cost 0 也不行；第二位置仍可施放", () => {
  const { g, send, place, hand } = setup();
  place(0, 0, 3);
  hand(0, ["C-02", "C-02", "C-02"]);
  send(0, "cast", { slot: 0 });
  g.players[0].cost = 0;
  assert.equal(send(0, "reroll", { slot: 0 }).ok, false);
  assert.equal(send(0, "reroll", { slot: 1 }).ok, false);
  assert.equal(send(0, "cast", { slot: 1 }).ok, true);
});

test("R18 開關：允許重抽已用牌位", () => {
  const { g, send, place, hand } = setup(["witch", "miko"], { rerollUsedSlots: true, confirmHand: false });
  place(0, 0, 3);
  hand(0, ["C-02", "C-02", "C-02"]);
  g.players[0].confirmed = false;
  send(0, "cast", { slot: 0 });
  assert.equal(send(0, "reroll", { slot: 0 }).ok, true);
  assert.equal(g.players[0].hand[0].used, false);
});

test("QA13 射線遮蔽：先命中家具，擊破後才打到後方", () => {
  const { g, send, place, enemy, at, hand, game } = setup();
  place(0, 0, 3);
  const e = enemy("E01", 4, 3, { hp: 20, maxHp: 20 });
  g.furniture.push({ id: 9100, type: "F08", tile: at(2, 3), room: g.roomAt[at(2, 3)], hp: 4, maxHp: 4, searched: false, gen: 0, lockBy: null, destroyed: false, lit: false });
  hand(0, ["C-01", "C-01", "C-02"]);
  send(0, "cast", { slot: 0, tile: at(4, 3) });
  assert.equal(e.hp, 20);
  assert.equal(g.furniture.find(f => f.id === 9100).destroyed, true);
  send(0, "cast", { slot: 1, tile: at(4, 3) });
  assert.equal(e.hp, 16);
  void game;
});

test("QA15 射擊不穿牆：斜向或牆後無效，牌位保留", () => {
  const { g, send, place, at, hand } = setup();
  place(0, 0, 3);
  hand(0, ["C-01", "C-02", "C-02"]);
  const res = send(0, "cast", { slot: 0, tile: at(2, 2) });
  assert.equal(res.ok, false);
  assert.equal(g.players[0].hand[0].used, false);
});

test("QA16 範圍誤傷：未翻的寶箱被打爆，無掉落、內容移除", () => {
  const { g, send, place, at, hand } = setup();
  place(0, 0, 3);
  g.furniture.push({ id: 9200, type: "F04", tile: at(3, 3), room: g.roomAt[at(3, 3)], hp: 2, maxHp: 5, searched: false, gen: 0, lockBy: null, destroyed: false, lit: false });
  hand(0, ["C-03", "C-02", "C-02"]);
  const bag = g.players[0].bag.length;
  assert.equal(send(0, "cast", { slot: 0, tile: at(3, 3) }).ok, true);
  const f = g.furniture.find(f => f.id === 9200);
  assert.equal(f.destroyed, true);
  assert.equal(f.lost, true);
  assert.equal(g.players[0].bag.length, bag);
});

test("QA17 翻找中破壞：A 持鎖、B 打爆，A 提交失敗不收費", () => {
  const { g, send, place, at, hand } = setup();
  place(0, 2, 3); place(1, 3, 6);
  g.furniture.push({ id: 9300, type: "F04", tile: at(3, 3), room: g.roomAt[at(3, 3)], hp: 4, maxHp: 5, searched: false, gen: 0, lockBy: null, destroyed: false, lit: false });
  send(0, "lock", { furniture: 9300 });
  hand(1, ["C-01", "C-02", "C-02"]);
  send(1, "cast", { slot: 0, tile: at(3, 3) });
  const mystery = g.mystery;
  assert.equal(send(0, "search", { furniture: 9300 }).ok, false);
  assert.equal(g.players[0].cost, 3);
  assert.equal(g.mystery, mystery);
  assert.equal(g.players[0].lockFurniture, null);
});

test("QA19 外觀線索：書櫃出卷軸、武器架出本職武器、藥櫃出藥，共 3 Cost、神祕值 +3", () => {
  const { g, send, place, at } = setup(["witch", "miko"]);
  place(0, 3, 3);
  const mk = (id, type, x, y) => g.furniture.push({ id, type, tile: at(x, y), room: g.roomAt[at(x, y)], hp: 6, maxHp: 6, searched: false, gen: 0, lockBy: null, destroyed: false, lit: false });
  mk(9401, "F02", 2, 3); mk(9402, "F03", 4, 3); mk(9403, "F06", 3, 2);
  const m = g.mystery, before = g.players[0].bag.length;
  for (const id of [9401, 9402, 9403]) assert.equal(send(0, "search", { furniture: id }).ok, true);
  const got = g.players[0].bag.slice(before);
  assert.equal(got[0].kind, "scroll");
  assert.equal(got[1].kind, "weapon");
  assert.equal(require("../data.cjs").WEAPONS[got[1].id].cls, "witch");
  assert.equal(got[2].kind, "item");
  assert.ok(["IT02", "IT03", "IT04", "IT11", "IT12"].includes(got[2].id));
  assert.equal(g.players[0].cost, 0);
  assert.equal(g.mystery, m + 3);
});

test("QA21 未知資訊：門外只有一句提示", () => {
  const { g, game } = setup();
  const room = g.rooms.find(r => r.def === "RM17");
  const v = game.view(0).rooms[room.id];
  assert.equal(v.status, "unknown");
  assert.equal(v.name, undefined);
  assert.equal(v.danger, undefined);
  assert.ok(game.view(0).enemies.every(e => g.roomAt[e.tile] !== room.id));
});

test("QA22 重疊開門：兩人同輪進同一未知房只加 1", () => {
  const { g, T } = setup();
  const room = g.rooms.find(r => r.status === "unknown" && r.kind === "normal");
  const m = g.mystery;
  T.reveal(room.id, 0);
  T.reveal(room.id, 1);
  assert.equal(g.mystery, m + 1);
});

test("QA23 禁忌：RM09 已揭露，他處累計 14 實傷 → 歸零預警，下次入房才喚醒病人", () => {
  const { g, T, send, at, place } = setup();
  const rm09 = g.rooms.find(r => r.def === "RM09");
  T.reveal(rm09.id, 0);
  for (let k = 0; k < 7; k++) { g.players[k % 3].shield = 0; T.hurtPlayer(g.players[k % 3], 2, "phys", "test"); }
  assert.equal(rm09.taboo.value, 0);
  assert.deepEqual(rm09.entrySpawn, ["E09", "E09"]);
  const before = g.enemies.filter(e => e.type === "E09").length;
  // 從門另一側走進 RM09
  const door = rm09.doors[0];
  const outside = g.roomAt[door.a] === rm09.id ? door.b : door.a;
  const inner = g.roomAt[door.a] === rm09.id ? door.a : door.b;
  g.rooms[g.roomAt[outside]].status = "revealed";
  g.furniture = g.furniture.filter(f => f.tile !== outside && f.tile !== inner);
  g.enemies = g.enemies.filter(e => e.tile !== outside && e.tile !== inner);
  g.players[0].tile = outside;
  assert.equal(send(0, "move", { tile: inner }).ok, true);
  assert.equal(g.enemies.filter(e => e.type === "E09").length, before + 2);
  void at; void place;
});

test("QA26／27 多門檻：49 累積到 55，輪末 +1，50 與 55 各執行一次並保留溢出", () => {
  const { g, T, send } = setup();
  g.mystery = 49;
  for (const t of g.timeline) if (t.at < 50) t.done = true;
  T.addMystery(6, "test");
  assert.equal(g.mystery, 55);
  assert.ok(g.timeline.filter(t => t.at === 50 || t.at === 55).every(t => !t.done), "即時記帳，輪末才觸發");
  send(0, "end"); send(1, "end"); send(2, "end");
  assert.equal(g.mystery, 56);
  assert.ok(g.timeline.filter(t => t.at === 50 || t.at === 55).every(t => t.done));
  assert.ok(g.timeline.filter(t => t.at === 65).every(t => !t.done));
});

test("QA32 救援：兩人同時救同一倒地者，後到者不扣費", () => {
  const { g, send, place, T } = setup();
  place(0, 3, 3); place(1, 2, 3); place(2, 4, 3);
  T.hurtPlayer(g.players[0], 99, "phys", "test");
  assert.equal(g.players[0].down, true);
  assert.equal(send(1, "rescue", { player: 0 }).ok, true);
  assert.equal(send(2, "rescue", { player: 0 }).ok, false);
  assert.equal(g.players[1].cost, 1);
  assert.equal(g.players[2].cost, 3);
  assert.equal(g.players[0].hp, 3);
  assert.equal(g.players[0].ended, true, "當輪救起不追加行動");
});

test("敵人預告與實際受擊相同：離開預告格就不會被打", () => {
  const { g, send, place, enemy, at } = setup(["witch", "sorcerer"]);
  place(0, 3, 3); place(1, 0, 0);
  const e = enemy("E01", 4, 3, { hp: 20, maxHp: 20 });
  e.intent = { shape: "adjacent", tile: at(3, 3), dmg: 2, type: "phys", target: 0 };
  send(0, "move", { tile: at(2, 3) });
  const hp = g.players[0].hp;
  send(0, "end"); send(1, "end");
  assert.equal(g.players[0].hp, hp);
});

test("守燈夫人：全員同意才集合；擊敗立即勝利（R21 預設）", () => {
  const { g, send, T } = setup(["witch", "sorcerer"]);
  const bossRoom = g.rooms[g.boss.room];
  const neighbor = g.rooms[bossRoom.neighbors[0]];
  neighbor.status = "revealed";
  assert.equal(send(0, "vote").ok, true);
  assert.equal(g.boss.summoned, false);
  assert.equal(send(1, "vote").ok, true);
  assert.equal(g.boss.summoned, true);
  const boss = g.enemies.find(e => e.type === "BOSS");
  assert.equal(boss.hp, 98);
  boss.hp = 3;
  g.players[0].hand = [{ card: "C-01", used: false }, { card: "C-02", used: false }, { card: "C-02", used: false }];
  g.players[0].confirmed = true;
  // 讓魔女站在王的直線上
  const p = g.players[0];
  const free = T.interior(bossRoom).find(i => T.X(i) === T.X(boss.tile) && i !== boss.tile && !g.players.some(q => q.tile === i) && Math.abs(T.Y(i) - T.Y(boss.tile)) <= 5 && !g.furniture.some(f => f.tile === i && !f.destroyed));
  p.tile = free;
  const between = T.interior(bossRoom).filter(i => T.X(i) === T.X(boss.tile) && (T.Y(i) - T.Y(free)) * (T.Y(i) - T.Y(boss.tile)) < 0);
  for (const i of between) { g.players.filter(q => q.tile === i && q !== p).forEach(q => { q.tile = T.interior(bossRoom).find(t => !between.includes(t) && t !== boss.tile && t !== free && !g.players.some(o => o.tile === t)); }); }
  const res = send(0, "cast", { slot: 0, tile: boss.tile });
  assert.equal(res.ok, true, res.error);
  assert.equal(g.result, "won");
});

test("R21 撤離版：擊敗王後回到玄關才勝利", () => {
  const { g, T, send } = setup(["witch", "sorcerer"], { bossWin: "evacuate" });
  g.rooms[g.rooms[g.boss.room].neighbors[0]].status = "revealed";
  T.startBoss();
  const boss = g.enemies.find(e => e.type === "BOSS");
  boss.hp = 1;
  g.players[0].hand = [{ card: "T-01", used: false }];
  g.players[0].cls = "sorcerer";
  // 直接以傷害函式擊倒王（位置測試另見上一案例）
  g.players[0].tile = boss.tile + 1;
  boss.sigils = 1;
  g.players[0].hand = [{ card: "T-01", used: false }];
  g.players[0].confirmed = true;
  assert.equal(send(0, "cast", { slot: 0, enemy: boss.id }).ok, true);
  assert.equal(g.boss.dead, true);
  assert.equal(g.phase, "play");
  const start = g.rooms.find(r => r.kind === "start");
  const spots = T.freeTiles(start);
  g.players[0].tile = spots[0]; g.players[1].tile = spots[1];
  send(1, "unlock");
  assert.equal(g.result, "won");
});

test("神祕值 105 崩落判負", () => {
  const { g, T, send } = setup(["witch", "sorcerer"]);
  g.mystery = 104;
  for (const t of g.timeline) if (t.at < 105) t.done = true;
  send(0, "end"); send(1, "end");
  assert.equal(g.result, "lost");
  void T;
});

test("門不占格：跨門只花 1 步", () => {
  const { g, send, T } = setup();
  const start = g.rooms.find(r => r.kind === "start");
  const door = start.doors.find(d => g.rooms[d.rooms.find(r => r !== start.id)].kind !== "boss");
  const inside = g.roomAt[door.a] === start.id ? door.a : door.b, outside = door.a === inside ? door.b : door.a;
  g.furniture = g.furniture.filter(f => f.tile !== inside && f.tile !== outside);
  g.enemies = g.enemies.filter(e => e.tile !== outside);
  g.players.forEach((p, k) => { if (k) p.tile = T.freeTiles(start).find(i => i !== inside); });
  g.players[0].tile = inside;
  const before = g.players[0].move;
  assert.equal(send(0, "move", { tile: outside }).ok, true);
  assert.equal(before - g.players[0].move, 1);
  assert.equal(g.roomAt[g.players[0].tile], g.roomAt[outside]);
});

test("牆擋射線：相鄰房間沒有門的地方打不過去", () => {
  const { g, T, send, hand } = setup();
  const room = g.rooms.find(r => r.kind === "normal" && r.rx > 0 && !r.doors.some(d => d.rooms.includes(r.id - 1)));
  if (!room) return;
  const left = g.rooms[room.id - 1];
  room.status = "revealed"; left.status = "revealed";
  const y = room.y0 + 1;
  g.furniture = g.furniture.filter(f => ![T.I(room.x0, y), T.I(left.x0 + 6, y)].includes(f.tile));
  g.enemies = g.enemies.filter(e => ![T.I(room.x0, y), T.I(left.x0 + 6, y)].includes(e.tile));
  const e = T.spawnEnemy("E01", T.I(left.x0 + 6, y), { hp: 20, maxHp: 20, leash: left.id });
  g.players[0].tile = T.I(room.x0, y);
  hand(0, ["C-01", "C-02", "C-02"]);
  send(0, "cast", { slot: 0, tile: e.tile });
  assert.equal(e.hp, 20);
});

test("整組重抽與確定這三張", () => {
  const { g, send } = setup(["witch", "miko"]);
  const p = g.players[0];
  assert.equal(send(0, "cast", { slot: 0, tile: p.tile }).ok, false, "未確定前不能施放");
  assert.equal(send(0, "reroll-all").ok, true);
  assert.equal(p.cost, 2);
  assert.equal(p.hand.length, 3);
  assert.equal(p.drawPile.length + p.discard.length + 3, 10);
  assert.equal(send(0, "confirm").ok, true);
  assert.equal(send(0, "reroll-all").ok, false);
  assert.equal(send(0, "reroll", { slot: 0 }).ok, false);
});

test("點名：安定房不足時延後；只點已安定房；有人進房即解除；逾期觸發房間機制", () => {
  const { g, T, send } = setup();
  for (const t of g.timeline) if (t.at < 10) t.done = true;
  const call = g.timeline.find(t => t.kind === "call");
  for (const t of g.timeline) if (t !== call) t.done = true;
  g.mystery = call.at - 1;
  send(0, "end"); send(1, "end"); send(2, "end");
  assert.equal(g.calls.length, 0);
  assert.equal(g.pendingCalls.length, 1);
  // 安定三間房，其中兩間是異常房
  const anomalies = g.rooms.filter(r => r.kind === "anomaly");
  const rm09 = anomalies.find(r => r.def === "RM09"), rm11 = anomalies.find(r => r.def === "RM11");
  for (const r of [rm09, rm11, g.rooms.find(r => r.kind === "normal")]) r.status = "settled";
  anomalies.filter(r => r !== rm09 && r !== rm11).forEach(r => { r.status = "revealed"; });
  g.players.forEach(p => { p.tile = T.freeTiles(g.rooms.find(r => r.kind === "start"))[p.seat]; });
  send(0, "end"); send(1, "end"); send(2, "end");
  assert.equal(g.pendingCalls.length, 0);
  assert.ok(g.calls.length >= 1);
  assert.ok(g.calls.every(c => [rm09.id, rm11.id].includes(c.room)), "只點已安定的異常房");
  const first = g.calls[0];
  const room = g.rooms[first.room];
  g.players[0].tile = T.freeTiles(room)[0];
  send(0, "unlock");
  assert.equal(first.done, true);
  // 其他沒人去的點名逾期 → 觸發房間機制
  const others = g.calls.filter(c => !c.done);
  for (let k = 0; k < 3; k++) { send(0, "end"); send(1, "end"); send(2, "end"); g.players[0].tile = T.freeTiles(g.rooms.find(r => r.kind === "start"))[0]; }
  for (const c of others) assert.equal(c.failed, true);
});

test("玄關旁是發育區：沒有敵人", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const { g } = setup(["witch", "miko"], {}, seed);
    const start = g.rooms.find(r => r.kind === "start");
    for (const id of start.neighbors) {
      const r = g.rooms[id];
      if (r.kind === "normal") assert.equal(g.enemies.filter(e => g.roomAt[e.tile] === r.id).length, 0);
    }
  }
});

test("十間異常房都會生成，且不在玄關隔壁", () => {
  for (let seed = 1; seed <= 15; seed++) {
    const { g } = setup(["witch", "miko"], {}, seed);
    const defs = g.rooms.filter(r => r.kind === "anomaly").map(r => r.def).sort();
    assert.equal(defs.length, 10);
    assert.equal(new Set(defs).size, 10);
    const start = g.rooms.find(r => r.kind === "start");
    assert.ok(start.neighbors.every(id => g.rooms[id].kind !== "anomaly"));
  }
});

test("RM05／RM16 信物機關：兩個信物都操作後安定", () => {
  const { g, T, send } = setup();
  const room = g.rooms.find(r => r.def === "RM05");
  room.status = "revealed";
  g.enemies = g.enemies.filter(e => g.roomAt[e.tile] !== room.id);
  const tokens = g.furniture.filter(f => f.room === room.id && f.type === "F12");
  assert.equal(tokens.length, 2);
  for (const [k, f] of tokens.entries()) {
    const spot = T.freeTiles(room).find(i => Math.abs(T.X(i) - T.X(f.tile)) + Math.abs(T.Y(i) - T.Y(f.tile)) === 1);
    g.players[k].tile = spot;
    assert.equal(send(k, "interact", { furniture: f.id }).ok, true);
  }
  assert.equal(room.status, "settled");
});

test("RM15 禁忌：每擊殺一敵 -1，歸零後再進房召回敵影", () => {
  const { g, T, send, enemy, place, at, hand } = setup();
  const rm15 = g.rooms.find(r => r.def === "RM15");
  T.reveal(rm15.id, 0);
  place(0, 0, 3);
  for (let k = 0; k < 5; k++) {
    const e = enemy("E01", 2, 3, { hp: 1, maxHp: 1 });
    hand(0, ["C-01", "C-02", "C-02"]);
    send(0, "cast", { slot: 0, tile: at(2, 3) });
    assert.equal(g.enemies.includes(e), false);
  }
  assert.equal(rm15.taboo.value, 0);
  assert.deepEqual(rm15.entrySpawn, ["SHADE", "SHADE"]);
});

test("RM12 禁忌：消耗道具 -1；歸零後再進房要交出消耗品", () => {
  const { g, T, send } = setup();
  const rm12 = g.rooms.find(r => r.def === "RM12");
  T.reveal(rm12.id, 0);
  const p = g.players[0];
  p.bag.push({ uid: 99901, kind: "item", id: "IT04" }, { uid: 99902, kind: "item", id: "IT04" }, { uid: 99903, kind: "item", id: "IT04" });
  for (const uid of [99901, 99902, 99903]) assert.equal(send(0, "item", { uid }).ok, true);
  assert.equal(rm12.taboo.zero, true);
  assert.equal(rm12.toll, true);
  const door = rm12.doors[0];
  const outside = g.roomAt[door.a] === rm12.id ? door.b : door.a, inner = outside === door.a ? door.b : door.a;
  g.rooms[g.roomAt[outside]].status = "revealed";
  g.furniture = g.furniture.filter(f => f.tile !== outside && f.tile !== inner);
  g.enemies = g.enemies.filter(e => e.tile !== outside && e.tile !== inner);
  p.tile = outside;
  const items = p.bag.filter(b => b.kind === "item").length;
  assert.equal(send(0, "move", { tile: inner }).ok, true);
  assert.equal(p.bag.filter(b => b.kind === "item").length, items - 1);
  assert.equal(rm12.taboo.value, 3);
});

test("RM16 禁忌：本輪第 3 次施法是攻擊時 -1", () => {
  const { g, T, send, place, enemy, at, hand } = setup();
  const rm16 = g.rooms.find(r => r.def === "RM16");
  T.reveal(rm16.id, 0);
  place(0, 0, 3);
  enemy("E01", 4, 3, { hp: 50, maxHp: 50 });
  hand(0, ["C-02", "C-02", "C-01"]);
  send(0, "cast", { slot: 0 }); send(0, "cast", { slot: 1 });
  assert.equal(rm16.taboo.value, 3);
  send(0, "cast", { slot: 2, tile: at(4, 3) });
  assert.equal(rm16.taboo.value, 2);
});

test("壓力測試：隨機機器人 2～4 人跑完整局不出錯", () => {
  const rosters = [["witch", "sorcerer"], ["witch", "sorcerer", "miko"], ["miko", "miko", "witch", "sorcerer"]];
  for (let seed = 1; seed <= 12; seed++) {
    const out = botGame(seed, rosters[seed % 3], seed % 2 ? {} : { bossWin: "evacuate", passThroughAllies: false });
    assert.ok(["won", "lost", "timeout"].includes(out.result));
  }
});
