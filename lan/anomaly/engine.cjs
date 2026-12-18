// WitchQuest Anomaly 0.1｜主機權威的規則引擎
// 不碰 DOM、不碰網路。所有狀態可 JSON 序列化，亂數來自種子。
// server.cjs 把每位玩家的指令依收到順序交給 command()，再用 view() 產生各人可見的快照。
"use strict";

const D = require("./data.cjs");

// ---------- 亂數 ----------
function rng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: n => Math.floor(next() * n),
    pick: list => list[Math.floor(next() * list.length)],
    shuffle(list) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    },
    weighted(entries) {
      const total = entries.reduce((sum, entry) => sum + entry[entry.length - 1], 0);
      let roll = next() * total;
      for (const entry of entries) {
        roll -= entry[entry.length - 1];
        if (roll < 0) return entry;
      }
      return entries[entries.length - 1];
    }
  };
}

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const ROOM = 7;

class GameError extends Error {}
const fail = message => { throw new GameError(message); };

function createGame({ seed = Date.now(), players, rules = {} }) {
  if (!Array.isArray(players) || players.length < 1 || players.length > 4) throw new Error("需要 1～4 位玩家");
  const R = { ...D.DEFAULT_RULES, ...rules };
  const random = rng(seed);
  const W = R.mansionCols * ROOM, H = R.mansionRows * ROOM;
  const I = (x, y) => y * W + x;
  const X = i => i % W, Y = i => Math.floor(i / W);
  const dist = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b));
  const edgeKey = (a, b) => Math.min(a, b) + "-" + Math.max(a, b);
  // 一格往某方向走一步；出界或撞牆回傳 -1（不同房之間只有門能通）
  function step(i, dir) {
    const x = X(i) + DIRS[dir][0], y = Y(i) + DIRS[dir][1];
    if (x < 0 || y < 0 || x >= W || y >= H) return -1;
    const n = I(x, y);
    return passEdge(i, n) ? n : -1;
  }
  function passEdge(a, b) {
    if (g.tiles[a] === 0 || g.tiles[b] === 0) return false;
    return g.roomAt[a] === g.roomAt[b] || !!g.doorEdges[edgeKey(a, b)];
  }
  const neighbors4 = i => [0, 1, 2, 3].map(d => step(i, d)).filter(n => n >= 0);

  const g = {
    gameId: "g" + (seed >>> 0).toString(36) + "-" + Math.floor(random.next() * 1e6).toString(36),
    seed, rules: R, W, H,
    tiles: new Array(W * H).fill(0), roomAt: new Array(W * H).fill(-1), doorEdges: {}, doors: [],
    rooms: [], furniture: [], enemies: [], players: [], ground: {},
    round: 0, phase: "play", result: null,
    mystery: 0, timeline: [], calls: [], pendingCalls: [], mutations: {}, trials: {},
    quests: [], castLog: [], log: [],
    boss: { summoned: false, votes: [], dead: false, room: -1, evac: false },
    layout: random.pick(D.LAYOUTS),
    nextId: 1, castCounter: 0, teamLoss: 0, lastCaster: null,
    results: {}
  };
  const uid = () => g.nextId++;
  const log = (text, kind = "info") => {
    g.log.push({ round: g.round, text, kind });
    if (g.log.length > 120) g.log.splice(0, g.log.length - 120);
  };

  // ---------- 宅邸生成 ----------
  function generate() {
    const cols = R.mansionCols, rows = R.mansionRows;
    for (let ry = 0; ry < rows; ry++) for (let rx = 0; rx < cols; rx++) {
      const room = {
        id: g.rooms.length, rx, ry, x0: rx * ROOM, y0: ry * ROOM,
        kind: "normal", def: null, name: "", hint: "", danger: null,
        status: "unknown", doors: [], neighbors: [], mech: null, taboo: null,
        serviceUsed: false, mealLost: false, awake: false, suspended: 0
      };
      g.rooms.push(room);
      for (let y = 0; y < ROOM; y++) for (let x = 0; x < ROOM; x++) {
        const i = I(room.x0 + x, room.y0 + y);
        g.tiles[i] = 1;
        g.roomAt[i] = room.id;
      }
    }
    const roomId = (rx, ry) => ry * cols + rx;
    const edges = [];
    for (let ry = 0; ry < rows; ry++) for (let rx = 0; rx < cols; rx++) {
      if (rx + 1 < cols) edges.push([roomId(rx, ry), roomId(rx + 1, ry)]);
      if (ry + 1 < rows) edges.push([roomId(rx, ry), roomId(rx, ry + 1)]);
    }
    // 玄關在下排中央附近，王房隨機但只有一扇門（不能當捷徑）
    const start = roomId(Math.floor(cols / 2), rows - 1);
    const candidates = g.rooms.map(r => r.id).filter(id => id !== start);
    const boss = random.pick(candidates);
    // 其他房間先做生成樹，再加環路
    const parent = g.rooms.map((_, i) => i);
    const find = i => parent[i] === i ? i : (parent[i] = find(parent[i]));
    const chosen = [];
    for (const edge of random.shuffle(edges.filter(e => !e.includes(boss)))) {
      const a = find(edge[0]), b = find(edge[1]);
      if (a !== b) { parent[a] = b; chosen.push(edge); }
    }
    const extra = edges.filter(e => !e.includes(boss) && !chosen.includes(e));
    for (const edge of random.shuffle(extra).slice(0, Math.max(3, Math.floor(extra.length * 0.35)))) chosen.push(edge);
    chosen.push(random.pick(edges.filter(e => e.includes(boss))));
    for (const [a, b] of chosen) {
      const A = g.rooms[a], B = g.rooms[b];
      // 門是牆上的開口，不占格：記錄兩側相鄰的兩格
      let ta, tb;
      if (A.ry === B.ry) { ta = I(A.x0 + ROOM - 1, A.y0 + 3); tb = I(B.x0, B.y0 + 3); }
      else { ta = I(A.x0 + 3, A.y0 + ROOM - 1); tb = I(B.x0 + 3, B.y0); }
      const door = { a: ta, b: tb, rooms: [a, b] };
      g.doors.push(door);
      g.doorEdges[edgeKey(ta, tb)] = door;
      A.doors.push(door); B.doors.push(door);
      A.neighbors.push(b); B.neighbors.push(a);
    }

    const S = g.rooms[start];
    Object.assign(S, { kind: "start", name: "玄關", hint: "你醒來的地方。", danger: null, status: "settled" });
    const Bo = g.rooms[boss];
    Object.assign(Bo, { kind: "boss", name: "守燈夫人的房間", hint: "門縫底下的燈光，正在等全員到齊。", danger: "V" });
    g.boss.room = boss;

    // 4 間異常房放在不同區塊，避開玄關與王房
    const others = random.shuffle(g.rooms.filter(r => r.kind === "normal").map(r => r.id));
    const anomalyIds = Object.keys(D.ANOMALY_ROOMS);
    const used = [];
    for (const def of anomalyIds) {
      const pickId = others.find(id => !used.includes(id) && !g.rooms[id].neighbors.includes(start) &&
        used.every(u => Math.abs(g.rooms[u].rx - g.rooms[id].rx) + Math.abs(g.rooms[u].ry - g.rooms[id].ry) > 1)) ??
        others.find(id => !used.includes(id) && !g.rooms[id].neighbors.includes(start)) ??
        others.find(id => !used.includes(id));
      if (pickId === undefined) break;
      used.push(pickId);
      const room = g.rooms[pickId], A = D.ANOMALY_ROOMS[def];
      Object.assign(room, { kind: "anomaly", def, name: A.owner, hint: A.hint, danger: A.danger });
      room.mech = { ...A.mech, done: 0 };
      if (A.taboo) room.taboo = { value: A.taboo.init, init: A.taboo.init, zero: false };
    }
    const names = random.shuffle([...D.NORMAL_ROOM_NAMES]);
    for (const room of g.rooms.filter(r => r.kind === "normal")) {
      room.name = names.pop() ?? "無名房間";
      room.hint = random.pick(D.NORMAL_HINTS);
      room.mech = { type: "lamps", need: 1, done: 0 };
    }
    for (const room of g.rooms) furnish(room);
  }

  function interior(room) {
    const out = [];
    for (let y = 0; y < ROOM; y++) for (let x = 0; x < ROOM; x++) out.push(I(room.x0 + x, room.y0 + y));
    return out;
  }
  function doorInner(room) {
    return room.doors.map(d => g.roomAt[d.a] === room.id ? d.a : d.b);
  }
  function blockedForLayout(i) { return g.furniture.some(f => f.tile === i && !f.destroyed); }
  function roomConnected(room, extraBlock) {
    const open = interior(room).filter(i => !blockedForLayout(i) && i !== extraBlock);
    if (!open.length) return false;
    const seen = new Set([open[0]]), queue = [open[0]];
    while (queue.length) {
      const c = queue.shift();
      for (const [dx, dy] of DIRS) {
        const n = I(X(c) + dx, Y(c) + dy);
        if (g.roomAt[n] === room.id && !seen.has(n) && open.includes(n)) { seen.add(n); queue.push(n); }
      }
    }
    return seen.size === open.length;
  }
  function placeFurniture(room, type, extra = {}) {
    const inner = new Set(doorInner(room));
    const spots = random.shuffle(interior(room).filter(i => !inner.has(i) && !blockedForLayout(i) && !g.enemies.some(e => e.tile === i) && !groundAt(i).length));
    for (const i of spots) {
      if (!roomConnected(room, i)) continue;
      const F = D.FURNITURE[type];
      const f = { id: uid(), type, tile: i, room: room.id, hp: F.hp, maxHp: F.hp, searched: false, gen: 0, lockBy: null, destroyed: false, lit: false, ...extra };
      g.furniture.push(f);
      return f;
    }
    return null;
  }
  function freeTiles(room, avoid = []) {
    return interior(room).filter(i => !blockedForLayout(i) && !g.enemies.some(e => e.tile === i) &&
      !g.players.some(p => p.tile === i) && !avoid.includes(i));
  }
  function addGround(i, id) { (g.ground[i] ??= []).push({ uid: uid(), id }); }
  function groundAt(i) { return g.ground[i] ?? []; }

  function furnish(room) {
    if (room.kind === "start") { placeFurniture(room, "F01"); placeFurniture(room, "F06"); return; }
    const nearStart = room.kind === "normal" && room.neighbors.some(id => g.rooms[id].kind === "start");
    if (room.kind === "boss") return;
    if (room.kind === "anomaly") {
      const A = D.ANOMALY_ROOMS[room.def];
      if (A.mech.type === "lamps") for (let k = 0; k < A.mech.need; k++) placeFurniture(room, "F09");
      if (A.mech.type === "tokens") for (let k = 0; k < A.mech.need; k++) placeFurniture(room, "F12");
      if (A.mech.type === "rack") {
        placeFurniture(room, "F11");
        for (let k = 0; k < A.mech.need; k++) addGround(random.pick(freeTiles(room, doorInner(room))), A.mech.item);
      }
      for (const type of A.furniture) placeFurniture(room, type);
      for (const type of A.startEnemies) spawnEnemy(type, random.pick(freeTiles(room, doorInner(room))), { leash: room.id });
      return;
    }
    placeFurniture(room, "F09");
    const pool = ["F01", "F01", "F02", "F03", "F04", "F06", "F07", "F08"];
    // 玄關旁的房間是發育區：沒有敵人，保證有書櫃與一件補給
    if (nearStart) { placeFurniture(room, "F02"); placeFurniture(room, random.pick(["F01", "F06", "F03"])); }
    const count = nearStart ? 1 : 1 + random.int(3);
    for (let k = 0; k < count; k++) placeFurniture(room, random.pick(pool));
    if (!nearStart && random.next() < 0.45) spawnEnemy(random.pick(["E01", "E03", "E05", "E06"]), random.pick(freeTiles(room, doorInner(room))), { leash: room.id });
  }

  function spawnEnemy(type, tile, extra = {}) {
    if (tile === undefined) return null;
    const E = D.ENEMIES[type];
    const hp = extra.hp ?? E.hp;
    const e = {
      id: uid(), type, name: E.name, tile, hp, maxHp: hp, pdef: E.pdef ?? 0, mdef: E.mdef ?? 0,
      sigils: 0, weak: 0, intent: null, leash: null, sorcTouched: false, rot: 0, phase: 1, ...extra
    };
    g.enemies.push(e);
    return e;
  }

  // ---------- 玩家 ----------
  function createPlayers() {
    const start = g.rooms.find(r => r.kind === "start");
    const spots = interior(start).filter(i => !blockedForLayout(i));
    const center = I(start.x0 + 3, start.y0 + 3);
    spots.sort((a, b) => dist(a, center) - dist(b, center));
    players.forEach((info, seat) => {
      const C = D.CLASSES[info.cls] ?? fail("未知職業");
      g.players.push({
        seat, name: String(info.name || C.name).slice(0, 16), cls: info.cls, tile: spots[seat],
        hp: R.startHp, maxHp: R.startHp, shield: 0, ward: 0, move: 0, cost: 0,
        deck: [...C.deck], drawPile: random.shuffle([...C.deck]), discard: [], hand: [], deckDirty: false,
        weapon: C.weapon, bag: [{ uid: uid(), kind: "item", id: "IT02" }, { uid: uid(), kind: "item", id: "IT03" }],
        relics: [], ended: false, down: false, papers: [], fireballs: [],
        amp: 1, seq: 0, rerolls: 0, freeReroll: false, styptic: false, moved: 0,
        flags: {}, floorFlags: {}, wp01Rooms: [], lockFurniture: null, lastCastAt: 0
      });
    });
  }

  // ---------- 地圖查詢 ----------
  const roomOf = i => g.roomAt[i] >= 0 ? g.rooms[g.roomAt[i]] : null;
  const roomsOfTile = i => g.tiles[i] === 1 ? [g.roomAt[i]] : [];
  const playerRoom = p => roomOf(p.tile);
  function tileKnown(i) {
    if (g.tiles[i] === 1) return g.rooms[g.roomAt[i]].status !== "unknown";
    return false;
  }
  const furnAt = i => g.furniture.find(f => f.tile === i && !f.destroyed);
  const enemyAt = i => g.enemies.find(e => e.tile === i);
  const playerAt = i => g.players.find(p => p.tile === i);
  const active = p => !p.down;
  const enemiesIn = room => g.enemies.filter(e => g.roomAt[e.tile] === room.id);
  const safeRoom = room => room.status === "settled" && room.suspended <= 0 && !enemiesIn(room).length;
  const sameRoom = (a, b) => roomsOfTile(a).some(r => roomsOfTile(b).includes(r));
  const bossDoorKnown = () => g.rooms[g.boss.room].doors.some(d => d.rooms.some(r => r !== g.boss.room && g.rooms[r].status !== "unknown"));

  // ---------- 神祕值與時間軸 ----------
  function buildTimeline() {
    for (const t of D.TRIALS) g.timeline.push({ at: t.at, kind: "trial", id: t.id, label: t.stage + "・" + t.name, done: false });
    for (const group of D.CALL_GROUPS) {
      const order = random.shuffle(["call", "mutation"]);
      group.at.forEach((at, k) => g.timeline.push({ at, kind: order[k], count: group.count, label: order[k] === "call" ? "點名" : "異變", done: false }));
    }
    g.timeline.push({ at: R.collapseAt, kind: "collapse", label: "崩落", done: false });
    g.timeline.sort((a, b) => a.at - b.at);
  }
  function addMystery(n, reason) {
    if (g.boss.dead || n <= 0) return;
    g.mystery += n;
    log("神祕值 +" + n + "（" + reason + "）→ " + g.mystery, "mystery");
  }

  // ---------- 傷害 ----------
  function bossDefBonus(e) { return e.type === "BOSS" ? Math.min(2, g.furniture.filter(f => f.type === "F15" && !f.destroyed).length) : 0; }
  function hurtEnemy(e, amount, type, by) {
    if (!g.enemies.includes(e)) return 0;
    const def = type === "phys" ? e.pdef : type === "mag" ? e.mdef + bossDefBonus(e) : 0;
    const real = Math.max(0, Math.min(e.hp, Math.floor(amount) - def));
    e.hp -= real;
    if (e.hp <= 0) killEnemy(e, by);
    return real;
  }
  function killEnemy(e, by) {
    g.enemies = g.enemies.filter(x => x !== e);
    log((by ? by.name + " " : "") + "擊倒了" + e.name + "。", "combat");
    if (e.type !== "BOSS") {
      for (const room of g.rooms) if (room.def === "RM15" && room.taboo && room.status !== "unknown") tabooDown(room, 1);
      questProgress("Q15", 1);
    }
    if (e.type === "BOSS") {
      g.boss.dead = true;
      g.timeline.forEach(t => { t.done = true; });
      for (const f of g.furniture.filter(f => f.type === "F15")) f.destroyed = true;
      if (R.bossWin === "instant") return finish("won", "守燈夫人倒下了。宅邸的燈一盞盞熄滅，你們贏了。");
      g.boss.evac = true;
      log("守燈夫人倒下了。全員回到玄關即可離開。", "event");
      return;
    }
    if (e.tabooOf !== undefined) {
      const room = g.rooms[e.tabooOf];
      if (room.taboo && !g.enemies.some(x => x.tabooOf === room.id)) {
        room.taboo.value = room.taboo.init;
        room.taboo.zero = false;
        log(room.name + " 的禁忌計數重設為 " + room.taboo.init + "。", "taboo");
      }
    }
    if (e.trial && !g.enemies.some(x => x.trial === e.trial)) {
      delete g.trials[e.trial];
      log("考驗「" + D.TRIALS.find(t => t.id === e.trial).name + "」解除。", "event");
    }
    for (const room of g.rooms) checkSettle(room);
  }
  function hurtFurniture(f, amount, area) {
    if (!f || f.destroyed) return 0;
    if (area && f.glass === g.round) { f.glass = null; log(D.FURNITURE[f.type].name + " 的玻璃罩擋下了範圍傷害。"); return 0; }
    const real = Math.min(f.hp, Math.max(0, Math.floor(amount)));
    f.hp -= real;
    if (f.hp <= 0) {
      f.destroyed = true;
      f.lockBy = null;
      const F = D.FURNITURE[f.type];
      if (F.kind === "container" && !f.searched) { f.searched = true; f.lost = true; log(F.name + " 被破壞，裡面的東西也一起毀了。"); }
      else log(F.name + " 被破壞。");
      if (F.necessary) { f.respawn = true; log("必要機關會在原格空出時重生，已完成的進度保留。"); }
      for (const p of g.players) if (p.lockFurniture === f.id) p.lockFurniture = null;
    }
    return real;
  }
  function hurtPlayer(p, amount, type, src) {
    if (!active(p) || amount <= 0) return 0;
    let left = Math.floor(amount);
    const s = Math.min(p.shield, left); p.shield -= s; left -= s;
    const w = Math.min(p.ward, left); p.ward -= w; left -= w;
    const loss = Math.min(p.hp, left);
    p.hp -= loss;
    if (loss > 0) {
      g.teamLoss += loss;
      log(p.name + " 受到 " + loss + " 實傷" + (src ? "（" + src + "）" : "") + "。", "hurt");
      for (const room of g.rooms) {
        if (!room.taboo || room.status === "unknown" || room.taboo.zero) continue;
        if (room.def === "RM09") tabooDown(room, loss);
        if (room.def === "RM17" && loss >= 4) tabooDown(room, 1);
      }
      questProgress("Q09", loss);
      if (p.hp > 0 && p.styptic) { p.styptic = false; heal(p, 3, p, "止血粉"); }
      if (p.hp > 0 && p.hp <= p.maxHp / 2 && hasRelic(p, "RL23") && !p.floorFlags.RL23) {
        p.floorFlags.RL23 = true; p.ward = Math.min(6, p.ward + 3); log(p.name + " 的空酒杯給了 3 結界。");
      }
    }
    if (p.hp <= 0) {
      p.down = true; p.ended = true; p.shield = 0;
      releaseLock(p);
      log(p.name + " 倒地了。相鄰隊友可花 2 Cost 救起。", "hurt");
      if (g.players.every(x => x.down)) finish("lost", "全員倒地。宅邸把你們留下了。");
    }
    return loss;
  }
  function heal(p, amount, by, label) {
    if (!active(p)) return 0;
    let n = Math.floor(amount);
    if (by === p && label?.startsWith("道具") && hasRelic(p, "RL11") && !p.flags.RL11) { p.flags.RL11 = true; n += 1; }
    const real = Math.min(p.maxHp - p.hp, n);
    p.hp += real;
    if (real > 0) {
      log(p.name + " 回復 " + real + " HP（" + label + "）。");
      const q = g.quests.find(q => q.id === "Q17" && q.accepted && !q.delivered);
      if (q) { q.heals = (q.heals ?? []).filter(r => r > g.round - 3); q.heals.push(g.round); q.progress = Math.min(q.need, q.heals.length); }
    }
    return real;
  }
  const addShield = (p, n) => { if (active(p) && n > 0) p.shield += Math.floor(n); };
  const hasRelic = (p, id) => p.relics.includes(id);

  // ---------- 禁忌、點名、委託 ----------
  function tabooDown(room, n) {
    if (!room.taboo || room.taboo.zero) return;
    room.taboo.value = Math.max(0, room.taboo.value - n);
    if (room.taboo.value === 0) {
      room.taboo.zero = true;
      log("【禁忌歸零】" + room.name + "：" + D.ANOMALY_ROOMS[room.def].overdue, "taboo");
      tabooConsequence(room);
    }
  }
  function tabooConsequence(room) {
    if (room.def === "RM01") room.mealLost = true;
    if (room.def === "RM09") room.entrySpawn = ["E09", "E09"];
    if (room.def === "RM03") g.shelvesAsleep = g.round + 2;
    if (room.def === "RM04") room.mealLost = true;
    if (room.def === "RM05") room.clockStop = g.round + 2;
    if (room.def === "RM12") room.toll = true;
    if (room.def === "RM15") room.entrySpawn = ["SHADE", "SHADE"];
    if (room.def === "RM16") room.entrySpawn = ["E16"];
    if (room.def === "RM11") {
      const near = room.neighbors.map(id => g.rooms[id]).filter(r => r.status !== "unknown" && r.kind !== "boss");
      const target = near.length ? random.pick(near) : room;
      const e = spawnEnemy("E11", random.pick(freeTiles(target)), { tabooOf: room.id });
      if (e) log("摺臉玩偶出逃到「" + target.name + "」。", "taboo");
    }
    if (room.def === "RM17") {
      const helper = g.enemies.find(e => e.type === "E17" && e.leash === room.id);
      if (helper) { helper.leash = null; helper.tabooOf = room.id; }
      else spawnEnemy("E17", random.pick(freeTiles(room)), { tabooOf: room.id });
      log("執刀助手離開手術室，沿已知路徑尋找傷者。", "taboo");
    }
  }
  function questProgress(id, n) {
    const q = g.quests.find(q => q.id === id && q.accepted && !q.delivered);
    if (q) q.progress = Math.min(q.need, q.progress + n);
  }
  function checkSettle(room) {
    if (room.status !== "revealed" || !room.mech) return;
    if (room.mech.done < room.mech.need || enemiesIn(room).some(e => !e.trial)) return;
    room.status = "settled";
    if (room.def !== "RM05") questProgress("Q05", 1);
    log("「" + room.name + "」安定了。房內可以自由移動。", "event");
    addMystery(2, "安定");
    if (room.kind === "anomaly") {
      const A = D.ANOMALY_ROOMS[room.def];
      g.quests.push({ id: A.quest.id, room: room.id, text: A.quest.text, need: A.quest.need, pool: A.quest.pool, progress: 0, accepted: false, delivered: false });
    }
  }

  // ---------- 揭露與移動 ----------
  function reveal(room, p) {
    if (room.status !== "unknown") return;
    room.status = room.kind === "start" ? "settled" : "revealed";
    log(p.name + " 推開了門：「" + room.name + "」" + (room.danger ? "（危險 " + room.danger + "）" : "") + "。", "event");
    addMystery(1, "新房");
    const friendly = (room.kind === "anomaly" && D.ANOMALY_ROOMS[room.def].friendly) || (room.kind === "normal" && !enemiesIn(room).length);
    if (friendly && hasRelic(p, "RL02") && !p.floorFlags.RL02) { p.floorFlags.RL02 = true; heal(p, 3, p, "乾糧袋"); }
    questProgress("Q03", 1);
  }
  function onEnterRoom(p, from, to) {
    if (!to || from === to) return;
    if (to.entrySpawn?.length) {
      const types = to.entrySpawn;
      to.entrySpawn = [];
      const anchors = g.furniture.filter(f => f.room === to.id && (f.type === "F09" || f.type === "F12"));
      types.forEach((type, k) => {
        const anchor = anchors[k % Math.max(1, anchors.length)];
        const spot = (anchor && neighbors4(anchor.tile).find(i => g.roomAt[i] === to.id && !furnAt(i) && !enemyAt(i) && !playerAt(i))) ?? random.pick(freeTiles(to));
        spawnEnemy(type, spot, { leash: to.id, tabooOf: to.id });
      });
      log("「" + to.name + "」裡出現了" + types.map(t => D.ENEMIES[t].name).join("、") + "。", "taboo");
    }
    if (to.toll) {
      to.toll = false;
      const k = p.bag.findIndex(b => b.kind === "item" && !D.ITEMS[b.id].quest);
      if (k >= 0) {
        const [paid] = p.bag.splice(k, 1);
        log(p.name + " 交出「" + D.ITEMS[paid.id].name + "」，侍者收下了。", "taboo");
        if (to.taboo) { to.taboo.value = to.taboo.init; to.taboo.zero = false; }
      } else {
        spawnEnemy("E12", random.pick(freeTiles(to)), { leash: to.id, tabooOf: to.id });
        log(p.name + " 身上沒有消耗品，空盤侍者襲擊了！", "taboo");
      }
    }
    if (to.def === "RM04") {
      const q = g.quests.find(q => q.id === "Q04" && q.accepted && !q.delivered);
      if (q) { q.visitors = [...new Set([...(q.visitors ?? []), p.seat])]; q.progress = Math.min(q.need, q.visitors.length); }
    }
    if (hasRelic(p, "RL01") && !p.floorFlags.RL01 && to.status !== "settled" && (to.kind === "anomaly" || enemiesIn(to).length)) {
      p.floorFlags.RL01 = true; addShield(p, 3); log(p.name + " 的護門扣給了 3 盾。");
    }
  }
  // 跨門 1 步；安定且安全的房內免費；其他每格 1 步
  function stepCost(from, to) {
    if (g.roomAt[from] !== g.roomAt[to]) return 1;
    const room = g.rooms[g.roomAt[to]];
    return safeRoom(room) ? 0 : 1;
  }
  function enterable(i) {
    if (g.tiles[i] === 0) return false;
    if (g.tiles[i] === 1 && g.roomAt[i] === g.boss.room && !g.boss.summoned) return false;
    return true;
  }
  function allyPassExpand(p) {
    // Dijkstra。未知房入口只能是最後一步；隊友格可以經過（R17）但不能停留。
    const best = new Map([[p.tile, 0]]), prev = new Map();
    const queue = [[0, p.tile]];
    while (queue.length) {
      queue.sort((a, b) => a[0] - b[0]);
      const [c, cur] = queue.shift();
      if (c !== best.get(cur)) continue;
      if (cur !== p.tile && !tileKnown(cur)) continue;
      for (const n of neighbors4(cur)) {
        if (!enterable(n) || furnAt(n) || enemyAt(n)) continue;
        if (playerAt(n) && playerAt(n) !== p && !R.passThroughAllies) continue;
        if (!tileKnown(n) && playerAt(n)) continue;
        const nc = c + stepCost(cur, n);
        if (!best.has(n) || nc < best.get(n)) { best.set(n, nc); prev.set(n, cur); queue.push([nc, n]); }
      }
    }
    return { best, prev };
  }
  function reachable(p) {
    const { best, prev } = allyPassExpand(p);
    const out = {};
    for (const [tile, cost] of best) {
      if (tile === p.tile || cost > p.move || playerAt(tile)) continue;
      out[tile] = cost;
    }
    return { costs: out, prev };
  }

  // ---------- 鎖 ----------
  function releaseLock(p) {
    if (p.lockFurniture == null) return;
    const f = g.furniture.find(f => f.id === p.lockFurniture);
    if (f && f.lockBy === p.seat) f.lockBy = null;
    p.lockFurniture = null;
  }
  function checkLockRange(p) {
    const f = g.furniture.find(f => f.id === p.lockFurniture);
    if (f && dist(f.tile, p.tile) > 1) releaseLock(p);
  }

  // ---------- 掉落 ----------
  function rollLoot(pool, p) {
    const [kind, rarity] = random.weighted(D.POOLS[pool]);
    if (kind === "fixed") return { kind: "item", id: rarity };
    if (kind === "consumable") {
      const list = D.CONSUMABLES.filter(id => D.ITEMS[id].rarity === rarity);
      return { kind: "item", id: random.pick(list.length ? list : D.CONSUMABLES.filter(id => D.ITEMS[id].rarity === "常見")) };
    }
    if (kind === "scroll") {
      if (random.next() < 0.3) return { kind: "scroll", id: random.pick(D.CLASS_SCROLLS[p.cls]) };
      return { kind: "scroll", id: random.pick(D.LOOT_SCROLLS[rarity]) };
    }
    if (kind === "weapon") {
      const list = Object.keys(D.WEAPONS).filter(id => D.WEAPONS[id].cls === p.cls && D.WEAPONS[id].rarity === "少見");
      return { kind: "weapon", id: random.pick(list) };
    }
    const list = Object.keys(D.RELICS).filter(id => D.RELICS[id].rarity === rarity);
    return { kind: "relic", id: random.pick(list) };
  }
  function lootName(l) {
    return l.kind === "item" ? D.ITEMS[l.id].name : l.kind === "scroll" ? D.CARDS[l.id].name : l.kind === "weapon" ? D.WEAPONS[l.id].name : D.RELICS[l.id].name;
  }
  function giveLoot(p, l) {
    if (l.kind === "relic" && !hasRelic(p, l.id)) p.relics.push(l.id);
    else p.bag.push({ uid: uid(), ...l });
    if (l.kind === "item" && hasRelic(p, "RL09") && !p.flags.RL09) { p.flags.RL09 = true; heal(p, 1, p, "失物牌"); }
    log(p.name + " 取得「" + lootName(l) + "」。", "loot");
  }

  // ---------- 卡牌 ----------
  function drawCards(p, n) {
    for (let k = 0; k < n; k++) {
      if (!p.drawPile.length) { p.drawPile = random.shuffle(p.discard); p.discard = []; }
      if (!p.drawPile.length) break;
      p.hand.push({ card: p.drawPile.pop(), used: false });
    }
  }
  function lineRange(base) { return Math.max(1, base - (g.mutations.EV06 > 0 ? 1 : 0)); }
  // 沿方向追蹤：牆、未知、家具、單位會擋住
  function trace(from, dir, range, { forPlayer = true, pierceUnits = false } = {}) {
    const tiles = [];
    let cur = from, door = false;
    for (let k = 0; k < range; k++) {
      const i = step(cur, dir);
      if (i < 0 || !enterable(i)) break;
      if (forPlayer && !tileKnown(i)) break;
      if (g.roomAt[i] !== g.roomAt[cur]) door = true;
      cur = i;
      tiles.push(i);
      const f = furnAt(i);
      if (f) return { tiles, hit: { kind: "furniture", ref: f }, door };
      const e = enemyAt(i), q = playerAt(i);
      if (!pierceUnits && e) return { tiles, hit: { kind: "enemy", ref: e }, door };
      if (!pierceUnits && q) return { tiles, hit: { kind: "player", ref: q }, door };
    }
    return { tiles, hit: null, door };
  }
  function dirTo(from, to) {
    const dx = X(to) - X(from), dy = Y(to) - Y(from);
    if (dx && dy) return -1;
    if (!dx && !dy) return -1;
    return dy < 0 ? 0 : dx > 0 ? 1 : dy > 0 ? 2 : 3;
  }

  function addSigil(e, p) {
    const dmg = hurtEnemy(e, e.sigils, "mag", p);
    if (g.enemies.includes(e)) e.sigils = Math.min(6, e.sigils + 1);
    if (p.weapon === "WP06" && !p.flags.WP06) { p.flags.WP06 = true; addShield(p, 3); }
    return dmg;
  }

  // 統一施法流程
  function doCast(p, args) {
    const slot = args.slot;
    const h = p.hand[slot] ?? fail("沒有這個牌位。");
    if (h.used) fail("這個牌位本輪已經施放過。");
    if (R.confirmHand && !p.confirmed) fail("先按「確定這三張」再施放。");
    const C = D.CARDS[h.card];
    const prev = g.castLog.filter(c => c.player === p.seat && c.round === g.round).at(-1) ?? null;
    const seq = p.seq + 1;
    const amp = p.amp;
    const A = n => Math.floor(n * amp);
    const rec = { player: p.seat, round: g.round, seq, slot, card: h.card, target: null, dmg: 0, shield: 0, heal: 0, summon: 0, paperAtk: 0, sigils: 0, detonated: 0 };

    // 共用：直線攻擊，dmgFn(e) 回傳 [傷害, 類型]
    const shoot = (range, amount, type, after) => {
      const target = args.tile;
      if (!Number.isInteger(target) || target < 0 || target >= W * H) fail("請在直線上選一格。");
      const dir = dirTo(p.tile, target);
      if (dir < 0) fail("直線卷軸只能朝上下左右施放。");
      if (!tileKnown(target)) fail("不能對未知區域盲射。");
      const t = trace(p.tile, dir, lineRange(range));
      rec.target = { dir, tile: t.hit ? t.hit.ref.tile : (t.tiles.at(-1) ?? null), kind: t.hit?.kind ?? "empty" };
      if (t.hit?.kind === "enemy") {
        const e = t.hit.ref;
        let n = typeof amount === "function" ? amount(e) : amount;
        if (t.door && hasRelic(p, "RL07") && !p.flags.RL07) { p.flags.RL07 = true; n += 1; }
        rec.dmg += hurtEnemy(e, A(n), type, p);
        after?.(e);
      } else if (t.hit?.kind === "furniture") {
        const n = typeof amount === "function" ? amount(null) : amount;
        rec.dmg += 0;
        hurtFurniture(t.hit.ref, A(n));
      }
    };
    const pickEnemy = range => {
      const e = g.enemies.find(e => e.id === args.enemy) ?? fail("請選擇一名敵人。");
      if (!sameRoom(p.tile, e.tile) || dist(p.tile, e.tile) > range) fail("目標需在同房、距離 " + range + " 以內。");
      rec.target = { enemy: e.id, tile: e.tile };
      return e;
    };
    const pickAlly = (range, needActive = true) => {
      const q = g.players.find(q => q.seat === args.player) ?? fail("請選擇一名友方。");
      if (needActive && !active(q)) fail("對方已倒地。");
      if (dist(p.tile, q.tile) > range) fail("友方需在距離 " + range + " 以內。");
      rec.target = { player: q.seat };
      return q;
    };

    switch (h.card) {
      case "C-01": shoot(5, 4, "mag"); break;
      case "C-02": addShield(p, A(3)); rec.shield = A(3); break;
      case "W-01": {
        const t = args.tile;
        if (!Number.isInteger(t) || !tileKnown(t) || g.tiles[t] === 0) fail("請選一個已揭露的地格。");
        if (dist(p.tile, t) > 5) fail("火球術距離 5 以內。");
        p.fireballs.push({ tile: t, round: g.round + 1, mult: amp });
        rec.target = { tile: t };
        if (p.weapon === "WP03" && !p.flags.WP03) { p.flags.WP03 = true; addShield(p, 3); rec.shield += 3; }
        break;
      }
      case "W-02": p.amp = Math.min(2, p.amp * 1.5); break;
      case "T-01": {
        const e = pickEnemy(4);
        const n = e.sigils;
        if (n > 0) {
          e.sigils = 0;
          rec.detonated = n;
          rec.dmg += hurtEnemy(e, A(5 * n), "mag", p);
          if (hasRelic(p, "RL03") && !p.flags.RL03) { p.flags.RL03 = true; addShield(p, 2); }
          if (p.weapon === "WP07" && !p.flags.WP07) { p.flags.WP07 = true; addShield(p, 4); }
        }
        if (g.enemies.includes(e)) { rec.dmg += addSigil(e, p); rec.sigils = 1; }
        break;
      }
      case "T-02": {
        const e = pickEnemy(4);
        e.weak += 1;
        rec.dmg += addSigil(e, p); rec.sigils = 1;
        break;
      }
      case "M-01": {
        p.papers.push({ id: uid(), round: g.round });
        if (p.papers.length > 3) p.papers.shift();
        rec.summon = 1;
        if (p.weapon === "WP09" && !p.floorFlags.WP09) { p.floorFlags.WP09 = true; addShield(p, 2); rec.shield += 2; }
        if (p.weapon === "WP10" && !p.flags.WP10 && enemiesIn(playerRoom(p) ?? g.rooms[roomsOfTile(p.tile)[0]]).length) { p.flags.WP10 = true; addShield(p, 3); rec.shield += 3; }
        if (hasRelic(p, "RL04") && !p.flags.RL04) { p.flags.RL04 = true; addShield(p, 2); }
        break;
      }
      case "M-02": {
        const e = pickEnemy(4);
        for (const _ of p.papers) {
          if (!g.enemies.includes(e)) break;
          rec.dmg += hurtEnemy(e, 1, "mag", p);
          rec.paperAtk++;
        }
        break;
      }
      case "C-03": case "IT06": {
        const c = args.tile;
        if (!Number.isInteger(c) || !tileKnown(c) || g.tiles[c] === 0) fail("請選一個已揭露的地格。");
        if (dist(p.tile, c) > 3) fail("距離 3 以內。");
        rec.target = { tile: c };
        for (const i of cross(c)) {
          const e = enemyAt(i);
          if (e) rec.dmg += hurtEnemy(e, A(2), "phys", p);
          hurtFurniture(furnAt(i), A(2), true);
        }
        break;
      }
      case "C-04": {
        shoot(5, 2, "phys", e => { if (g.enemies.includes(e)) rec.dmg += hurtEnemy(e, A(2), "phys", p); });
        break;
      }
      case "C-07": shoot(5, seq === 1 ? 5 : 3, "phys"); break;
      case "C-08": shoot(5, seq === 2 && prev && prev.dmg > 0 ? 5 : 3, "phys"); break;
      case "C-09": shoot(5, seq === 3 ? 5 : 3, "phys"); break;
      case "C-10": shoot(4, 2, "mag"); addShield(p, A(2)); rec.shield = A(2); break;
      case "C-17": shoot(5, e => e && e.hp <= 3 ? 6 : 3, "phys"); break;
      case "C-20": shoot(4, 2, "mag", e => { if (g.enemies.includes(e)) e.weak += 1; }); break;
      case "C-23": { const n = A(seq === 1 ? 4 : 2); addShield(p, n); rec.shield = n; break; }
      case "C-26": { const q = pickAlly(4); addShield(q, A(3)); rec.shield = A(3); break; }
      case "C-31": { const q = pickAlly(3); rec.heal = heal(q, A(2), p, "急救微光"); break; }
      case "C-37": shoot(5, e => e && e.weak > 0 ? 5 : 4, "mag"); break;
      default: fail("這張卷軸尚未實作。");
    }
    h.used = true;
    p.seq = seq;
    if (seq === 3 && C.attack) {
      for (const room of g.rooms) if (room.def === "RM16" && room.taboo && room.status !== "unknown") tabooDown(room, 1);
      if (rec.dmg > 0 && (rec.target?.kind === "enemy" || rec.target?.enemy)) questProgress("Q16", 1);
    }
    g.castCounter++;
    p.lastCastAt = g.castCounter;
    g.lastCaster = p.seat;
    g.castLog.push(rec);
    if (g.castLog.length > 300) g.castLog.splice(0, g.castLog.length - 300);
    log(p.name + " 施放第 " + seq + " 張「" + C.name + "」" + (rec.dmg ? "，造成 " + rec.dmg + " 傷" : "") + (rec.shield ? "，得 " + rec.shield + " 盾" : "") + "。", "cast");
    return rec;
  }
  function cross(c) {
    const out = [c];
    for (const n of neighbors4(c)) {
      if (passEdge(c, n) && tileKnown(n)) out.push(n);
    }
    return out;
  }

  function rerollAll(p) {
    if (p.confirmed) fail("已經確定這三張，本輪不能再重抽。");
    const open = p.hand.filter(h => !h.used);
    if (!open.length) fail("沒有可以重抽的牌位。");
    if (p.cost < 1) fail("Cost 不足。");
    p.cost -= 1;
    // 原組放回剩餘牌池再抽，可能抽回原牌
    p.drawPile.push(...open.map(h => h.card));
    random.shuffle(p.drawPile);
    for (const h of open) h.card = p.drawPile.pop();
    p.rerolls++;
    log(p.name + " 整組重抽。");
  }
  function reroll(p, slot) {
    if (p.confirmed) fail("已經確定這三張，本輪不能再重抽。");
    const h = p.hand[slot] ?? fail("沒有這個牌位。");
    if (h.used && !R.rerollUsedSlots) fail("已施放的牌位不能重抽。");
    if (R.rerollLimitPerRound != null && p.rerolls >= R.rerollLimitPerRound) fail("本輪重抽次數已用完。");
    if (!p.drawPile.length) fail("剩餘牌池是空的，不能單張重抽。");
    const room = playerRoom(p);
    let free = false, reason = "";
    if (p.freeReroll) { free = true; reason = "備用彈匣"; }
    else if (p.weapon === "WP01" && room && enemiesIn(room).length && !p.wp01Rooms.includes(room.id)) { free = true; reason = "木杖"; }
    if (!free && p.cost < 1) fail("Cost 不足。");
    if (free) { if (reason === "備用彈匣") p.freeReroll = false; else p.wp01Rooms.push(room.id); }
    else p.cost -= 1;
    const old = h.card;
    h.card = p.drawPile.pop();
    h.used = false;
    p.drawPile.splice(random.int(p.drawPile.length + 1), 0, old);
    p.rerolls++;
    log(p.name + " 重抽牌位 " + (slot + 1) + (free ? "（" + reason + "免費）" : "") + "。");
  }

  // ---------- 道具 ----------
  function takeBag(p, uidValue, kind) {
    const k = p.bag.findIndex(b => b.uid === uidValue && (!kind || b.kind === kind));
    if (k < 0) fail("背包裡沒有這件東西。");
    return k;
  }
  function useItem(p, args) {
    const k = takeBag(p, args.uid, "item");
    const id = p.bag[k].id, T = D.ITEMS[id];
    if (T.quest) fail("任務物不能使用。");
    if (p.cost < T.cost) fail("Cost 不足。");
    const ally = (range, needActive = true) => {
      const q = g.players.find(q => q.seat === args.player) ?? fail("請選擇一名友方。");
      if (needActive ? !active(q) : active(q)) fail(needActive ? "對方已倒地。" : "對方沒有倒地。");
      if (dist(p.tile, q.tile) > range) fail("距離太遠。");
      return q;
    };
    const enemy = range => {
      const e = g.enemies.find(e => e.id === args.enemy) ?? fail("請選擇一名敵人。");
      if (!sameRoom(p.tile, e.tile) || dist(p.tile, e.tile) > range) fail("目標需在同房、距離 " + range + " 以內。");
      return e;
    };
    const furn = range => {
      const f = g.furniture.find(f => f.id === args.furniture && !f.destroyed) ?? fail("請選擇一件家具。");
      if (dist(p.tile, f.tile) > range) fail("距離太遠。");
      return f;
    };
    switch (id) {
      case "IT01": hurtFurniture(furn(1), 4); break;
      case "IT02": heal(p, 4, p, "道具・暖葉"); break;
      case "IT03": { const q = ally(1); heal(q, 3, p, "道具・應急繃帶"); break; }
      case "IT04": addShield(p, 6); break;
      case "IT06": {
        const c = args.tile;
        if (!Number.isInteger(c) || !tileKnown(c) || g.tiles[c] === 0 || dist(p.tile, c) > 3) fail("請選距離 3 內已揭露的地格。");
        for (const i of cross(c)) { const e = enemyAt(i); if (e) hurtEnemy(e, 3, "mag", p); hurtFurniture(furnAt(i), 3, true); }
        break;
      }
      case "IT07": { const e = enemy(3); e.weak += 1; addShield(p, 2); break; }
      case "IT08": hurtEnemy(enemy(3), 2, "phys", p); break;
      case "IT09": p.freeReroll = true; break;
      case "IT11": p.styptic = true; break;
      case "IT12": { const q = ally(2); heal(q, 6, p, "道具・強心藥"); break; }
      case "IT13": case "IT15": case "IT16": {
        const f = furn(T.range);
        if (T.range > 1 && dirTo(p.tile, f.tile) < 0) fail("長柄鉤需在直線上。");
        searchFurniture(p, f, { tool: id, prepaid: true });
        if (id === "IT16") addShield(p, 2);
        break;
      }
      case "IT20": p.move += 2; break;
      case "IT21": { const q = ally(3, false); if (!sameRoom(p.tile, q.tile)) fail("需在同房。"); revive(p, q, 3); break; }
      case "IT26": { const f = furn(1); if (f.type !== "F09") fail("需要相鄰的燈具。"); lightLamp(p, f); addShield(p, 2); break; }
      case "IT28": { const f = furn(1); if (D.FURNITURE[f.type].kind !== "container") fail("需要相鄰的容器。"); f.glass = g.round; break; }
      default: fail("這件道具尚未實作。");
    }
    p.cost -= T.cost;
    p.bag.splice(p.bag.findIndex(b => b.uid === args.uid), 1);
    questProgress("Q01", 1);
    questProgress("Q12", 1);
    p.lastItemAt = ++g.castCounter;
    for (const room of g.rooms) if (room.def === "RM12" && room.taboo && room.status !== "unknown") tabooDown(room, 1);
    log(p.name + " 使用「" + T.name + "」。");
  }

  function revive(p, q, hp) {
    if (active(q)) fail("對方沒有倒地。");
    q.down = false;
    q.hp = Math.min(q.maxHp, hp + (hasRelic(p, "RL24") && !p.floorFlags.RL24 ? (p.floorFlags.RL24 = true, 3) : 0));
    q.ended = true; // 當輪救起不追加行動
    log(p.name + " 救起了 " + q.name + "（" + q.hp + " HP），下一輪起可行動。", "event");
    heal(q, 0, p, "救援");
  }

  // ---------- 家具互動 ----------
  function searchFurniture(p, f, { tool = null, prepaid = false } = {}) {
    const F = D.FURNITURE[f.type];
    if (F.kind !== "container") fail("這件家具不能翻找。");
    if (f.destroyed) fail("家具已被破壞。");
    if (f.searched) fail("已經翻過了。");
    if (f.type === "F02" && g.shelvesAsleep > g.round) fail("書櫃正在休眠（第 " + g.shelvesAsleep + " 輪後恢復）。");
    if (f.lockBy != null && f.lockBy !== p.seat) fail("被 " + g.players[f.lockBy].name + " 使用中。");
    if (!prepaid && p.cost < 1) fail("Cost 不足。");
    if (!prepaid) p.cost -= 1;
    f.searched = true;
    f.gen++;
    f.lockBy = null;
    if (p.lockFurniture === f.id) p.lockFurniture = null;
    const loot = rollLoot(F.pool, p);
    log(p.name + " 翻找了" + F.name + "。");
    giveLoot(p, loot);
    if (tool === "IT15" && loot.kind === "item") heal(p, 1, p, "長柄小鏟");
    addMystery(1, "翻找");
    if (f.type === "F05") {
      const room = g.rooms[f.room];
      const type = room.kind === "anomaly" ? D.ANOMALY_ROOMS[room.def].minion : "E01";
      const e = spawnEnemy(type, random.pick(freeTiles(room)), { leash: room.id });
      if (e) log("收藏櫃裡爬出了" + e.name + "！", "combat");
    }
    return loot;
  }
  function lightLamp(p, f) {
    if (f.type !== "F09" && f.type !== "F12") fail("這不是機關。");
    if (f.lit) fail("這盞燈已經完成了。");
    const room = g.rooms[f.room];
    if (room.status === "unknown") fail("房間尚未揭露。");
    f.lit = true;
    room.mech.done = g.furniture.filter(x => x.room === room.id && x.type === f.type && x.lit).length;
    const verb = { RM17: " 熄掉了一盞無影燈。", RM05: " 撥動了一支指針。", RM16: " 把一面鏡子轉成背對。" }[room.def] ?? " 點亮了燈。";
    log(p.name + verb + "（" + room.mech.done + "/" + room.mech.need + "）");
    if (hasRelic(p, "RL12") && !(p.floorFlags.RL12 ??= []).includes(room.id)) { p.floorFlags.RL12.push(room.id); p.ward = Math.min(6, p.ward + 1); }
    checkSettle(room);
  }
  function interact(p, f) {
    if (dist(p.tile, f.tile) > 1) fail("需要站在相鄰格。");
    if (f.destroyed) fail("機關已損毀，等它重生。");
    const room = g.rooms[f.room];
    if (f.type === "F09" || f.type === "F12") {
      if (p.cost < 1) fail("Cost 不足。");
      lightLamp(p, f);
      p.cost -= 1;
      return;
    }
    if (f.type === "F11") {
      const need = room.mech.item;
      const k = p.bag.findIndex(b => b.kind === "item" && b.id === need);
      if (k < 0) fail("需要先拾起「" + D.ITEMS[need].name + "」。");
      if (room.mech.done >= room.mech.need) fail("已經全部歸位了。");
      if (p.cost < 1) fail("Cost 不足。");
      p.cost -= 1;
      p.bag.splice(k, 1);
      room.mech.done++;
      log(p.name + " 把" + D.ITEMS[need].name + "放回原位（" + room.mech.done + "/" + room.mech.need + "）。");
      checkSettle(room);
      return;
    }
    fail("這件家具沒有可以互動的機關。");
  }

  function roomService(p, args) {
    const room = playerRoom(p) ?? fail("需要在房間裡。");
    if (room.kind !== "anomaly") fail("這裡沒有服務。");
    if (room.status !== "settled") fail("房間安定後才開放服務。");
    if (room.serviceUsed) fail("這間房的服務已用過。");
    if (room.mealLost) fail("服務已失效。");
    if (room.clockStop > g.round) fail("錶停了，服務在第 " + room.clockStop + " 輪後恢復。");
    if (g.mutations.EV03 > 0) fail("異變「歇業時間」中，服務暫停。");
    if (enemiesIn(room).length) fail("房內還有敵人。");
    if (p.cost < 1) fail("Cost 不足。");
    const inRoom = g.players.filter(q => g.roomAt[q.tile] === room.id);
    switch (room.def) {
      case "RM01": for (const q of inRoom) heal(q, 3, p, "奶奶的湯"); break;
      case "RM09": {
        const downed = inRoom.find(q => q.down);
        if (downed) revive(p, downed, 4); else heal(p, 6, p, "留給你的床");
        break;
      }
      case "RM11": giveLoot(p, { kind: "item", id: "IT28" }); break;
      case "RM03": giveLoot(p, { kind: "scroll", id: random.pick(D.LOOT_SCROLLS.常見) }); break;
      case "RM04": {
        const q = g.players.find(q => q.seat === args.player && active(q) && g.roomAt[q.tile] === room.id) ?? p;
        q.ward = Math.min(6, q.ward + 2);
        log(q.name + " 借到了傘，得 2 結界。");
        break;
      }
      case "RM05": for (const q of g.players.filter(active)) q.freeReroll = true; log("全隊本輪各得 1 次免費單張重抽。"); break;
      case "RM12": for (const q of inRoom) heal(q, 4, p, "侍者的晚餐"); break;
      case "RM15": p.ward = Math.min(6, p.ward + 3); log(p.name + " 得 3 結界。"); break;
      case "RM16": giveLoot(p, { kind: "scroll", id: random.pick(D.CLASS_SCROLLS[p.cls]) }); break;
      case "RM17": {
        const q = g.players.find(q => q.seat === args.player && active(q) && g.roomAt[q.tile] === room.id) ?? p;
        heal(q, q.maxHp, p, "手術完成");
        break;
      }
    }
    p.cost -= 1;
    room.serviceUsed = true;
    log("「" + room.name + "」的服務已使用。");
  }

  function questAction(p, mode) {
    const room = playerRoom(p) ?? fail("需要在房間裡。");
    const q = g.quests.find(q => q.room === room.id) ?? fail("這間房沒有委託。");
    if (mode === "accept") {
      if (q.accepted) fail("已經承接了。");
      if (g.quests.filter(x => x.accepted && !x.delivered).length >= 3) fail("全隊同時最多 3 個委託。");
      q.accepted = true;
      if (q.id === "Q11") {
        const rooms = g.rooms.filter(r => r.status !== "unknown" && r.kind !== "boss" && r.id !== room.id);
        for (const r of random.shuffle(rooms).slice(0, 2)) addGround(random.pick(freeTiles(r)), "Q_TOY");
        log("兩件玩具散落在已知的房間裡。", "event");
      }
      log(p.name + " 承接委託：" + q.text, "event");
      return;
    }
    if (!q.accepted || q.delivered) fail("沒有可以交付的委託。");
    if (q.id === "Q11") {
      const toys = p.bag.filter(b => b.id === "Q_TOY");
      if (!toys.length) fail("身上沒有玩具。");
      for (const t of toys) { p.bag.splice(p.bag.indexOf(t), 1); q.progress++; }
      if (q.progress < q.need) { log(p.name + " 交回玩具（" + q.progress + "/" + q.need + "）。"); return; }
    }
    if (q.progress < q.need) fail("委託進度 " + q.progress + "/" + q.need + "，尚未完成。");
    q.delivered = true;
    giveLoot(p, rollLoot(q.pool, p));
    addMystery(1, "委託交付");
    log(p.name + " 交付委託「" + room.name + "」。", "event");
  }

  // 有可行動的玩家在被點名的房間裡，點名立即解除
  function checkCalls() {
    for (const call of g.calls.filter(c => !c.done && !c.failed)) {
      const p = g.players.find(p => active(p) && g.roomAt[p.tile] === call.room);
      if (!p) continue;
      call.done = true;
      log(p.name + " 回應了「" + g.rooms[call.room].name + "」的點名：" + D.ANOMALY_ROOMS[g.rooms[call.room].def].rollcall + "。", "event");
    }
  }

  // ---------- 王戰 ----------
  function summonVote(p) {
    if (g.boss.summoned) fail("王戰已經開始。");
    if (!bossDoorKnown()) fail("還沒找到守燈夫人的門。");
    const k = g.boss.votes.indexOf(p.seat);
    if (k >= 0) g.boss.votes.splice(k, 1); else g.boss.votes.push(p.seat);
    const need = g.players.filter(active).map(q => q.seat);
    if (need.every(s => g.boss.votes.includes(s))) startBoss();
    else log(p.name + (k >= 0 ? " 取消了集合。" : " 同意集合挑戰守燈夫人（" + g.boss.votes.length + "/" + need.length + "）。"), "event");
  }
  function startBoss() {
    const room = g.rooms[g.boss.room];
    g.boss.summoned = true;
    room.status = "revealed";
    const n = g.players.length;
    const center = I(room.x0 + 3, room.y0 + 3);
    const inner = doorInner(room)[0];
    const spots = interior(room).filter(i => i !== center).sort((a, b) => dist(a, inner) - dist(b, inner));
    for (const p of g.players.filter(active)) { releaseLock(p); p.tile = spots.find(i => !playerAt(i) || playerAt(i) === p); }
    spawnEnemy("BOSS", center, { hp: 49 * n, leash: room.id, boss: true });
    log("全員集合。守燈夫人抬起了提燈。", "event");
  }

  // ---------- 敵人 AI ----------
  function candidates(e) {
    return g.players.filter(p => active(p) && (e.leash == null ? g.roomAt[p.tile] !== g.boss.room || g.boss.summoned : g.roomAt[p.tile] === e.leash));
  }
  function chooseTarget(e) {
    const list = candidates(e);
    if (!list.length) return null;
    const E = D.ENEMIES[e.type];
    const near = (a, b) => dist(a.tile, e.tile) - dist(b.tile, e.tile) || a.seat - b.seat;
    switch (E.pick) {
      case "farthest": return [...list].sort((a, b) => -near(a, b))[0];
      case "lowestHp": return [...list].sort((a, b) => a.hp - b.hp || near(a, b))[0];
      case "loneliest": {
        const friends = p => g.players.filter(q => q !== p && active(q) && dist(q.tile, p.tile) <= 2).length;
        return [...list].sort((a, b) => friends(a) - friends(b) || near(a, b))[0];
      }
      case "lastItem": {
        const user = list.filter(p => p.lastItemAt).sort((a, b) => b.lastItemAt - a.lastItemAt)[0];
        return user ?? [...list].sort(near)[0];
      }
      case "lastCaster": {
        const caster = list.filter(p => p.lastCastAt).sort((a, b) => b.lastCastAt - a.lastCastAt)[0];
        return caster ?? [...list].sort(near)[0];
      }
      default: return [...list].sort(near)[0];
    }
  }
  function telegraph(e) {
    e.intent = null;
    if (e.type === "BOSS") return bossTelegraph(e);
    const E = D.ENEMIES[e.type], t = chooseTarget(e);
    if (!t) return;
    const a = E.attack;
    if (a.shape === "adjacent" && neighbors4(e.tile).includes(t.tile)) e.intent = { shape: "adjacent", tile: t.tile, dmg: a.dmg, type: a.type, target: t.seat };
    if (a.shape === "tile" && dist(e.tile, t.tile) <= a.range) e.intent = { shape: "tile", tile: t.tile, dmg: a.dmg, type: a.type, target: t.seat };
    if (a.shape === "line") {
      const dir = dirTo(e.tile, t.tile);
      if (dir >= 0 && dist(e.tile, t.tile) <= a.range) e.intent = { shape: "line", dir, range: a.range, dmg: a.dmg, type: a.type, target: t.seat, lifesteal: a.lifesteal ?? 0 };
    }
    if (a.shape === "room") {
      const counts = new Map();
      for (const p of g.players.filter(active)) {
        const r = g.roomAt[p.tile];
        if (r >= 0) counts.set(r, (counts.get(r) ?? 0) + 1);
      }
      const best = [...counts].sort((x, y) => y[1] - x[1])[0];
      if (best) e.intent = { shape: "room", room: best[0], dmg: a.dmg, type: a.type };
    }
  }
  function bossTelegraph(e) {
    if (e.phase === 1 && e.hp <= e.maxHp / 2) {
      e.phase = 2; e.rot = 0;
      const room = g.rooms[g.boss.room];
      for (let k = 0; k < 2; k++) placeFurniture(room, "F15");
      log("守燈夫人進入第二階段，兩盞守燈提燈亮起。", "event");
    }
    const rotation = e.phase === 1 ? ["patrol", "flame", "lamp"] : ["goodnight", "flame", "flame", "patrol"];
    let skill = rotation[e.rot % rotation.length];
    e.rot++;
    const room = g.rooms[g.boss.room];
    if (skill === "lamp") {
      const lantern = placeFurniture(room, "F15");
      if (!lantern) skill = "flame";
      else { e.intent = { shape: "lamp", lantern: lantern.id, label: "熄燈" }; return; }
    }
    if (skill === "goodnight") {
      const lantern = g.furniture.find(f => f.type === "F15" && !f.destroyed);
      const rooms = g.rooms.filter(r => r.taboo && r.status !== "unknown" && !r.taboo.zero).slice(0, 2).map(r => r.id);
      if (lantern && rooms.length) { e.intent = { shape: "goodnight", lantern: lantern.id, rooms, label: "晚安" }; return; }
      skill = "flame";
    }
    if (skill === "patrol") {
      const reach = bfs(e.tile, i => g.roomAt[i] === g.boss.room && !furnAt(i) && !enemyAt(i) && !playerAt(i), 2);
      let best = null, bestScore = -1;
      for (const [i] of reach) {
        if (i === e.tile) continue;
        const score = neighbors4(i).filter(n => playerAt(n) && active(playerAt(n))).length;
        if (score > bestScore) { best = i; bestScore = score; }
      }
      if (best != null) { e.intent = { shape: "patrol", dest: best, dmg: 4, type: "mag", label: "巡房" }; return; }
      skill = "flame";
    }
    const dirs = [0, 1, 2, 3].map(dir => ({ dir, hits: trace(e.tile, dir, 6, { forPlayer: false, pierceUnits: true }).tiles.filter(i => playerAt(i) && active(playerAt(i))).length }));
    dirs.sort((a, b) => b.hits - a.hits || a.dir - b.dir);
    e.intent = { shape: "flame", dirs: [dirs[0].dir, dirs[1].dir], dmg: 5, type: "mag", label: "燭焰" };
  }

  function bfs(from, ok, limit = Infinity) {
    const seen = new Map([[from, 0]]), queue = [from];
    while (queue.length) {
      const c = queue.shift();
      if (seen.get(c) >= limit) continue;
      for (const n of neighbors4(c)) if (!seen.has(n) && ok(n)) { seen.set(n, seen.get(c) + 1); queue.push(n); }
    }
    return seen;
  }
  // 即時預告：回傳會被打到的格子
  function intentTiles(e) {
    const it = e.intent;
    if (!it) return [];
    switch (it.shape) {
      case "adjacent": case "tile": return [it.tile];
      case "line": return trace(e.tile, it.dir, it.range, { forPlayer: false }).tiles;
      case "room": return interior(g.rooms[it.room]);
      case "patrol": return [it.dest, ...neighbors4(it.dest)];
      case "flame": return it.dirs.flatMap(d => trace(e.tile, d, 6, { forPlayer: false, pierceUnits: true }).tiles);
      default: return [];
    }
  }
  function enemyDamage(e, n) { return e.weak > 0 ? Math.floor(n * 0.7) : n; }
  function executeIntent(e) {
    const it = e.intent;
    if (!it || !g.enemies.includes(e)) return;
    const name = e.name;
    switch (it.shape) {
      case "adjacent": case "tile": {
        const q = playerAt(it.tile);
        if (q && active(q)) hurtPlayer(q, enemyDamage(e, it.dmg), it.type, name);
        else log(name + " 撲了個空。");
        break;
      }
      case "line": {
        const t = trace(e.tile, it.dir, it.range, { forPlayer: false });
        if (t.hit?.kind === "player" && active(t.hit.ref)) {
          const loss = hurtPlayer(t.hit.ref, enemyDamage(e, it.dmg), it.type, name);
          if (it.lifesteal && loss + 1 > 0) e.hp = Math.min(e.maxHp, e.hp + it.lifesteal);
        } else if (t.hit?.kind === "furniture") { hurtFurniture(t.hit.ref, enemyDamage(e, it.dmg)); log(name + " 的攻擊被家具擋下。"); }
        else log(name + " 的攻擊落空。");
        break;
      }
      case "room": {
        const room = g.rooms[it.room];
        log(name + " 開始咀嚼「" + room.name + "」。", "combat");
        for (const q of g.players.filter(q => active(q) && g.roomAt[q.tile] === room.id)) hurtPlayer(q, enemyDamage(e, it.dmg), it.type, name);
        break;
      }
      case "patrol": {
        if (playerAt(it.dest) || enemyAt(it.dest) || furnAt(it.dest)) { log("守燈夫人的去路被擋住，停在原地。"); break; }
        e.tile = it.dest;
        log("守燈夫人巡房。", "combat");
        for (const n of neighbors4(it.dest)) { const q = playerAt(n); if (q && active(q)) hurtPlayer(q, enemyDamage(e, it.dmg), it.type, "巡房"); }
        break;
      }
      case "flame": {
        log("守燈夫人揮出燭焰。", "combat");
        for (const d of it.dirs) {
          const t = trace(e.tile, d, 6, { forPlayer: false, pierceUnits: true });
          for (const i of t.tiles) { const q = playerAt(i); if (q && active(q)) hurtPlayer(q, enemyDamage(e, it.dmg), it.type, "燭焰"); }
          if (t.hit?.kind === "furniture") hurtFurniture(t.hit.ref, it.dmg);
        }
        break;
      }
      case "lamp": {
        const lantern = g.furniture.find(f => f.id === it.lantern);
        if (!lantern || lantern.destroyed) { log("提燈被擊破，熄燈中斷。", "event"); break; }
        const rooms = g.rooms.filter(r => r.status === "settled" && r.kind !== "start").slice(0, 2);
        for (const r of rooms) r.suspended = 2;
        lantern.destroyed = true;
        log("守燈夫人熄燈：" + (rooms.map(r => "「" + r.name + "」").join("、") || "沒有房間") + "暫停自由通行兩輪。", "event");
        break;
      }
      case "goodnight": {
        const lantern = g.furniture.find(f => f.id === it.lantern);
        if (!lantern || lantern.destroyed) { log("提燈被擊破，晚安中斷。", "event"); break; }
        for (const id of it.rooms) { const r = g.rooms[id]; if (r.taboo && !r.taboo.zero) { r.taboo.value = 1; tabooDown(r, 1); } }
        break;
      }
    }
  }
  function moveEnemy(e) {
    const E = D.ENEMIES[e.type];
    if (!E.steps || e.type === "BOSS" || !g.enemies.includes(e)) return;
    const t = chooseTarget(e);
    if (!t) return;
    const passable = i => enterable(i) && tileKnown(i) && !furnAt(i) && (e.leash == null ? g.roomAt[i] !== g.boss.room : g.roomAt[i] === e.leash);
    const free = i => passable(i) && !enemyAt(i) && !playerAt(i);
    const a = E.attack;
    const good = i => {
      if (a.shape === "adjacent") return neighbors4(i).includes(t.tile);
      if (a.shape === "tile") return dist(i, t.tile) <= a.range;
      if (a.shape === "line") {
        const dir = dirTo(i, t.tile);
        if (dir < 0 || dist(i, t.tile) > a.range) return false;
        let c = i;
        for (let k = 1; k < dist(i, t.tile); k++) { c = step(c, dir); if (c < 0 || !passable(c) || enemyAt(c) || playerAt(c)) return false; }
        return step(c, dir) === t.tile;
      }
      return true;
    };
    if (good(e.tile)) return;
    const reach = bfs(e.tile, free, E.steps);
    const toTarget = bfs(t.tile, passable);
    let best = e.tile, bestKey = [good(e.tile) ? 0 : 1, toTarget.get(e.tile) ?? 999, 0];
    for (const [i, steps] of reach) {
      const key = [good(i) ? 0 : 1, toTarget.get(i) ?? 999, steps];
      if (key[0] < bestKey[0] || (key[0] === bestKey[0] && (key[1] < bestKey[1] || (key[1] === bestKey[1] && key[2] < bestKey[2])))) { best = i; bestKey = key; }
    }
    e.tile = best;
  }

  // ---------- 輪次 ----------
  function startRound() {
    g.round++;
    for (const room of g.rooms) if (room.suspended > 0) room.suspended--;
    for (const p of g.players) {
      p.shield = 0;
      p.move = g.mutations.EV01 > 0 ? R.movePerRound - 1 : R.movePerRound;
      p.cost = R.costPerRound;
      p.ended = p.down;
      p.seq = 0; p.amp = 1; p.confirmed = false; p.rerolls = 0; p.freeReroll = false; p.styptic = false; p.flags = {}; p.moved = 0;
      p.discard.push(...p.hand.map(h => h.card));
      p.hand = [];
      if (p.deckDirty) { p.drawPile = random.shuffle([...p.deck]); p.discard = []; p.deckDirty = false; }
      if (!p.down) drawCards(p, 3);
    }
    // 必要機關重生
    for (const f of g.furniture.filter(f => f.destroyed && f.respawn)) {
      if (!playerAt(f.tile) && !enemyAt(f.tile)) { f.destroyed = false; f.respawn = false; f.hp = f.maxHp; log(D.FURNITURE[f.type].name + " 重生了。"); }
    }
    // 蓄發：依玩家序結算，不占本輪施法序
    for (const p of g.players) {
      for (const fb of p.fireballs.filter(fb => fb.round === g.round)) {
        const e = enemyAt(fb.tile);
        if (e) hurtEnemy(e, Math.floor(10 * fb.mult), "mag", p);
        else hurtFurniture(furnAt(fb.tile), Math.floor(10 * fb.mult), true);
        log(p.name + " 的火球落在原格" + (e ? "，命中" + e.name : "，沒有命中敵人") + "。", "combat");
      }
      p.fireballs = p.fireballs.filter(fb => fb.round > g.round);
    }
    // 紙人自動攻擊（召喚者下一輪起）
    for (const p of g.players.filter(active)) {
      let bonus = p.weapon === "WP11" ? 2 : 0;
      for (const paper of p.papers.filter(x => x.round < g.round)) {
        const targets = g.enemies.filter(e => sameRoom(e.tile, p.tile) && dist(e.tile, p.tile) <= 4).sort((a, b) => dist(a.tile, p.tile) - dist(b.tile, p.tile) || a.id - b.id);
        if (!targets.length) break;
        hurtEnemy(targets[0], 1 + bonus, "mag", p);
        bonus = 0;
      }
    }
    sorcererContact();
    for (const e of g.enemies) telegraph(e);
    if (g.phase === "play") log("第 " + g.round + " 輪開始。", "round");
  }
  function sorcererContact() {
    for (const p of g.players.filter(p => active(p) && p.weapon === "WP05")) {
      for (const e of g.enemies.filter(e => !e.sorcTouched && sameRoom(e.tile, p.tile))) {
        e.sorcTouched = true;
        if (e.sigils === 0) e.sigils = 1;
      }
    }
  }
  function maybeEndRound() {
    if (g.phase !== "play") return;
    if (g.players.some(p => active(p) && !p.ended)) return;
    // 敵方階段：依敵人序號結算已預告行動，再移動
    const order = [...g.enemies].sort((a, b) => a.id - b.id);
    for (const e of order) { if (g.phase !== "play") return; executeIntent(e); }
    for (const e of order) { if (g.phase !== "play") return; moveEnemy(e); }
    // 輪末
    checkCalls();
    for (const call of g.calls.filter(c => !c.done && !c.failed && g.round >= c.deadline)) {
      call.failed = true;
      const room = g.rooms[call.room];
      log("【點名逾期】" + room.name + "：" + D.ANOMALY_ROOMS[room.def].overdue, "taboo");
      tabooConsequence(room);
    }
    for (const room of g.rooms.filter(r => r.def === "RM11" && r.taboo && r.status !== "unknown" && !r.taboo.zero)) {
      const someone = g.players.some(p => active(p) && g.roomAt[p.tile] === room.id);
      if (someone) room.taboo.value = room.taboo.init; else tabooDown(room, 1);
    }
    for (const e of g.enemies) if (e.weak > 0) e.weak--;
    for (const k of Object.keys(g.mutations)) if (g.mutations[k] > 0) { g.mutations[k]--; if (!g.mutations[k]) { delete g.mutations[k]; log("異變「" + D.MUTATIONS[k].name + "」結束。"); } }
    addMystery(1, "完整一輪");
    // 先前因安定房不足而延後的點名
    while (g.pendingCalls.length && rollCall(g.pendingCalls[0])) g.pendingCalls.shift();
    dispatchTimeline();
    if (g.phase !== "play") return;
    startRound();
  }
  function dispatchTimeline() {
    for (const t of g.timeline) {
      if (t.done || t.at > g.mystery || g.phase !== "play") continue;
      t.done = true;
      if (t.kind === "collapse") return finish("lost", "神祕值達到 " + t.at + "，宅邸崩落了。");
      if (t.kind === "trial") spawnTrial(t.id);
      if (t.kind === "call") { if (!rollCall(t.count)) { g.pendingCalls.push(t.count); log("點名的時刻到了，但宅邸還在等你們安定更多房間。", "event"); } }
      if (t.kind === "mutation") mutate();
    }
  }
  // 點名只點已安定的異常房，且全隊安定房數（不含玄關）達到門檻後才開始。
  function rollCall(count) {
    const settled = g.rooms.filter(r => r.kind !== "start" && r.status === "settled").length;
    if (settled < R.callMinSettled) return false;
    const eligible = g.rooms.filter(r => r.kind === "anomaly" && r.status === "settled" && !g.calls.some(c => c.room === r.id && !c.done && !c.failed));
    const n = Math.min(count, g.players.length, eligible.length);
    if (!n) return false;
    for (const room of random.shuffle(eligible).slice(0, n)) {
      g.calls.push({ room: room.id, deadline: g.round + 2, done: false, failed: false });
      log("【點名】「" + room.name + "」：" + D.ANOMALY_ROOMS[room.def].rollcall + "。第 " + (g.round + 2) + " 輪結束前有人進房即可解除；逾期：" + D.ANOMALY_ROOMS[room.def].overdue, "event");
    }
    checkCalls();
    return true;
  }
  function mutate() {
    const id = random.pick(Object.keys(D.MUTATIONS));
    g.mutations[id] = D.MUTATIONS[id].rounds;
    log("【異變】" + D.MUTATIONS[id].name + "：" + D.MUTATIONS[id].text + "（" + D.MUTATIONS[id].rounds + " 輪）", "event");
  }
  function spawnTrial(id) {
    const n = g.players.length;
    const T = D.TRIALS.find(t => t.id === id);
    const E = D.ENEMIES[id];
    const count = id === "OR01" ? n : id === "OR02" ? 2 : Math.min(3, Math.max(2, n));
    const hp = id === "OR01" ? E.hpPer : Math.ceil(E.hpPer * n / count);
    const rooms = g.rooms.filter(r => r.status !== "unknown" && r.kind !== "boss");
    const actives = g.players.filter(active);
    let spawned = 0;
    for (let k = 0; k < count; k++) {
      const anchor = actives[k % actives.length];
      const anchorRoom = g.roomAt[anchor?.tile] >= 0 ? g.rooms[g.roomAt[anchor.tile]] : rooms[0];
      const pool = id === "OR04" ? rooms.filter(r => !g.players.some(p => g.roomAt[p.tile] === r.id)) : [anchorRoom, ...anchorRoom.neighbors.map(i => g.rooms[i]).filter(r => rooms.includes(r))];
      const room = pool.length ? random.pick(pool) : random.pick(rooms);
      const tiles = freeTiles(room).filter(i => g.players.every(p => dist(p.tile, i) >= 2));
      const e = spawnEnemy(id, random.pick(tiles.length ? tiles : freeTiles(room)), { hp, trial: id, leash: null });
      if (e) spawned++;
    }
    if (spawned) { g.trials[id] = true; log("【考驗・" + T.stage + "】緋紅「" + T.name + "」降臨（" + spawned + " 體）。", "event"); }
  }
  function finish(result, text) {
    g.phase = "over";
    g.result = result;
    g.resultText = text;
    log(text, result === "won" ? "win" : "lose");
  }

  // ---------- 指令入口 ----------
  function command(seat, cmd) {
    const key = seat + ":" + String(cmd?.id ?? "");
    if (cmd?.id != null && g.results[key]) return { ...g.results[key], duplicate: true };
    let result;
    try {
      if (!cmd || typeof cmd !== "object") fail("指令格式不正確。");
      if (cmd.game !== g.gameId) fail("這不是目前的這一局。");
      if (cmd.round !== g.round) fail("局面已進入下一輪，請重新操作。");
      if (g.phase !== "play") fail("遊戲已經結束。");
      const p = g.players[seat] ?? fail("沒有這個座位。");
      const args = cmd.args ?? {};
      if (cmd.type === "vote") { if (!active(p)) fail("倒地時不能投票。"); summonVote(p); }
      else {
        if (!active(p)) fail("你已倒地，等待隊友救援。");
        if (p.ended) fail("你已結束本輪。");
        run(p, cmd.type, args);
      }
      checkCalls();
      checkEvac();
      maybeEndRound();
      result = { ok: true };
    } catch (error) {
      if (!(error instanceof GameError)) throw error;
      result = { ok: false, error: error.message };
    }
    if (cmd?.id != null) {
      g.results[key] = result;
      const keys = Object.keys(g.results);
      if (keys.length > 2000) for (const k of keys.slice(0, 500)) delete g.results[k];
    }
    return result;
  }
  function run(p, type, a) {
    switch (type) {
      case "move": {
        const target = a.tile;
        if (!Number.isInteger(target)) fail("請選擇目的地。");
        if (playerAt(target)) fail("那一格已經有人了。");
        const { costs, prev } = reachable(p);
        if (!(target in costs)) fail(enemyAt(target) || furnAt(target) ? "那一格被占住了。" : "步數不足或無法抵達。");
        const fromRoom = playerRoom(p);
        let path = [], c = target;
        while (c !== p.tile) { path.unshift(c); c = prev.get(c); }
        p.move -= costs[target];
        p.moved += path.length;
        if (hasRelic(p, "RL06") && !p.flags.RL06 && path.some((i, k) => g.roomAt[i] !== g.roomAt[k ? path[k - 1] : p.tile] && g.rooms[g.roomAt[i]].status !== "unknown")) { p.flags.RL06 = true; p.move += 1; }
        p.tile = target;
        checkLockRange(p);
        const room = roomOf(target);
        if (room && room.status === "unknown") reveal(room, p);
        onEnterRoom(p, fromRoom, room);
        for (const item of groundAt(target).splice(0)) { p.bag.push({ uid: item.uid, kind: "item", id: item.id }); log(p.name + " 拾起「" + D.ITEMS[item.id].name + "」。", "loot"); }
        delete g.ground[target];
        sorcererContact();
        break;
      }
      case "lock": {
        const f = g.furniture.find(f => f.id === a.furniture && !f.destroyed) ?? fail("找不到家具。");
        if (D.FURNITURE[f.type].kind !== "container" || f.searched) fail("這件家具沒有可翻找的內容。");
        if (dist(f.tile, p.tile) > 1) fail("需要站在相鄰格。");
        if (f.lockBy != null && f.lockBy !== p.seat) fail("被 " + g.players[f.lockBy].name + " 使用中。");
        releaseLock(p);
        f.lockBy = p.seat; p.lockFurniture = f.id;
        break;
      }
      case "unlock": releaseLock(p); break;
      case "search": {
        const f = g.furniture.find(f => f.id === a.furniture) ?? fail("找不到家具。");
        if (a.gen != null && a.gen !== f.gen) fail("家具狀態已更新，請重新選擇。");
        if (dist(f.tile, p.tile) > 1) fail("需要站在相鄰格。");
        searchFurniture(p, f);
        break;
      }
      case "interact": {
        const f = g.furniture.find(f => f.id === a.furniture) ?? fail("找不到家具。");
        interact(p, f);
        break;
      }
      case "cast": doCast(p, a); break;
      case "reroll": reroll(p, a.slot); break;
      case "reroll-all": rerollAll(p); break;
      case "confirm":
        if (p.confirmed) fail("已經確定了。");
        p.confirmed = true;
        log(p.name + " 確定了這輪的三張卷軸。");
        break;
      case "item": useItem(p, a); break;
      case "give": {
        const k = takeBag(p, a.uid);
        const q = g.players.find(q => q.seat === a.player && q !== p) ?? fail("請選擇隊友。");
        if (dist(p.tile, q.tile) > 1) fail("交換需要相鄰。");
        const [thing] = p.bag.splice(k, 1);
        q.bag.push(thing);
        log(p.name + " 把「" + (thing.kind === "item" ? D.ITEMS[thing.id].name : thing.kind === "scroll" ? D.CARDS[thing.id].name : thing.kind === "weapon" ? D.WEAPONS[thing.id].name : D.RELICS[thing.id].name) + "」交給 " + q.name + "。");
        break;
      }
      case "rescue": {
        const q = g.players.find(q => q.seat === a.player) ?? fail("請選擇倒地的隊友。");
        if (active(q)) fail("對方已經被救起了。");
        if (dist(p.tile, q.tile) > 1) fail("救援需要相鄰。");
        if (p.cost < 2) fail("Cost 不足（救援 2）。");
        p.cost -= 2;
        revive(p, q, 3);
        break;
      }
      case "equip-scroll": {
        const k = takeBag(p, a.uid, "scroll");
        if (p.cost < 1) fail("Cost 不足。");
        if (p.deck.length >= 10) {
          const r = p.deck.indexOf(a.replace);
          if (r < 0) fail("武器已裝滿 10 張，請選一張要換下的卷軸。");
          p.bag.push({ uid: uid(), kind: "scroll", id: p.deck[r] });
          p.deck.splice(r, 1);
        }
        p.deck.push(p.bag[k].id);
        p.bag.splice(k, 1);
        p.cost -= 1; p.deckDirty = true;
        log(p.name + " 調整了武器卷軸（下輪生效）。");
        break;
      }
      case "unequip-scroll": {
        const r = p.deck.indexOf(a.card);
        if (r < 0) fail("武器裡沒有這張卷軸。");
        if (p.deck.length <= 3) fail("武器至少保留 3 張。");
        if (p.cost < 1) fail("Cost 不足。");
        p.bag.push({ uid: uid(), kind: "scroll", id: p.deck[r] });
        p.deck.splice(r, 1);
        p.cost -= 1; p.deckDirty = true;
        break;
      }
      case "equip-weapon": {
        const k = takeBag(p, a.uid, "weapon");
        if (p.cost < 1) fail("Cost 不足。");
        const W2 = D.WEAPONS[p.bag[k].id];
        if (W2.cls !== p.cls) fail("不是本職武器。");
        const old = p.weapon;
        p.weapon = p.bag[k].id;
        p.bag.splice(k, 1, { uid: uid(), kind: "weapon", id: old });
        p.cost -= 1;
        log(p.name + " 換上了" + W2.name + "。");
        break;
      }
      case "service": roomService(p, a); break;
      case "quest-accept": questAction(p, "accept"); break;
      case "quest-deliver": questAction(p, "deliver"); break;
      case "end":
        releaseLock(p);
        p.ended = true;
        log(p.name + " 結束本輪行動。");
        break;
      default: fail("未知的操作。");
    }
  }
  function checkEvac() {
    if (!g.boss.evac || g.phase !== "play") return;
    const start = g.rooms.find(r => r.kind === "start");
    const alive = g.players.filter(active);
    if (alive.length && alive.every(p => g.roomAt[p.tile] === start.id)) finish("won", "全員回到玄關，離開了宅邸。");
  }

  // 主機用：斷線玩家釋放鎖、代結束
  function releaseLocksFor(seat) { const p = g.players[seat]; if (p) releaseLock(p); }
  function forceEnd(seat) {
    const p = g.players[seat];
    if (!p || p.ended || g.phase !== "play") return false;
    releaseLock(p); p.ended = true;
    log("房主代 " + p.name + " 結束本輪。");
    maybeEndRound();
    return true;
  }

  // ---------- 可見資訊 ----------
  function view(seat) {
    const me = g.players[seat];
    const known = i => tileKnown(i);
    const rooms = g.rooms.map(r => {
      const doorKnown = r.doors.some(d => known(d));
      const isBoss = r.kind === "boss";
      if (r.status === "unknown") {
        return { id: r.id, x0: r.x0, y0: r.y0, status: "unknown", hint: doorKnown ? r.hint : null, boss: isBoss && doorKnown };
      }
      const A = r.kind === "anomaly" ? D.ANOMALY_ROOMS[r.def] : null;
      const quest = g.quests.find(q => q.room === r.id);
      return {
        id: r.id, x0: r.x0, y0: r.y0, status: r.status, kind: r.kind, def: r.def, name: r.name, hint: r.hint, danger: r.danger,
        safe: safeRoom(r), suspended: r.suspended, outOfControl: r.status === "settled" && !safeRoom(r) || !!r.taboo?.zero,
        mech: r.mech && { need: r.mech.need, done: r.mech.done, type: r.mech.type, text: A ? A.settle : "點亮房內的壁燈，並清除敵人。" },
        taboo: r.taboo && { value: r.taboo.value, init: r.taboo.init, zero: r.taboo.zero, text: A.taboo.text },
        service: A && { text: A.service, used: r.serviceUsed, lost: r.mealLost },
        quest: quest && { ...quest, heals: undefined },
        call: g.calls.find(c => c.room === r.id && !c.done && !c.failed) ? { deadline: g.calls.find(c => c.room === r.id && !c.done && !c.failed).deadline, text: A.rollcall, overdue: A.overdue } : null,
        boss: isBoss
      };
    });
    // 未知區域不外流：只送已知格，以及已知門後的入口格（9）
    const tiles = g.tiles.map((t, i) => t === 0 ? 0 : known(i) ? t : (neighbors4(i).some(n => known(n)) ? 9 : 0));
    const visibleTile = i => known(i);
    const next = g.timeline.find(t => !t.done);
    return {
      gameId: g.gameId, seat, round: g.round, phase: g.phase, result: g.result, resultText: g.resultText ?? null, W, H, layout: g.layout,
      rules: R,
      tiles,
      doors: g.doors.filter(d => known(d.a) || known(d.b)).map(d => [d.a, d.b]),
      rooms,
      furniture: g.furniture.filter(f => visibleTile(f.tile)).map(f => ({
        id: f.id, type: f.type, name: D.FURNITURE[f.type].name, hint: D.FURNITURE[f.type].hint, kind: D.FURNITURE[f.type].kind,
        tile: f.tile, hp: f.hp, maxHp: f.maxHp, searched: f.searched, lost: !!f.lost, destroyed: f.destroyed, lit: f.lit, gen: f.gen,
        lockBy: f.lockBy, room: f.room
      })),
      enemies: g.enemies.filter(e => visibleTile(e.tile)).map(e => ({
        id: e.id, type: e.type, name: e.name, tile: e.tile, hp: e.hp, maxHp: e.maxHp, pdef: e.pdef, mdef: e.mdef + bossDefBonus(e),
        sigils: e.sigils, weak: e.weak, trial: e.trial ?? null, roaming: e.leash == null, boss: e.type === "BOSS",
        intent: e.intent && { ...e.intent, tiles: intentTiles(e), label: e.intent.label ?? describeIntent(e) }
      })),
      ground: Object.fromEntries(Object.entries(g.ground).filter(([i, list]) => list.length && visibleTile(+i)).map(([i, list]) => [i, list.map(x => ({ id: x.id, name: D.ITEMS[x.id].name }))])),
      players: g.players.map(p => ({
        seat: p.seat, name: p.name, cls: p.cls, clsName: D.CLASSES[p.cls].name, tile: p.tile, hp: p.hp, maxHp: p.maxHp,
        shield: p.shield, ward: p.ward, move: p.move, cost: p.cost, ended: p.ended, down: p.down,
        weapon: p.weapon, weaponName: D.WEAPONS[p.weapon].name, relics: p.relics.map(id => ({ id, ...D.RELICS[id] })),
        confirmed: !!p.confirmed, papers: p.papers.length, amp: p.amp, seq: p.seq, fireballs: p.fireballs, lock: p.lockFurniture,
        hand: p.hand.map(h => ({ card: h.card, used: h.used, name: D.CARDS[h.card].name, text: D.CARDS[h.card].text, target: D.CARDS[h.card].target, attack: D.CARDS[h.card].attack }))
      })),
      me: me && {
        reach: me.down || me.ended ? {} : reachable(me).costs,
        deck: me.deck.map(id => ({ id, name: D.CARDS[id].name })), drawLeft: me.drawPile.length, discard: me.discard.length,
        bag: me.bag.map(b => {
          const T = b.kind === "item" ? D.ITEMS[b.id] : b.kind === "scroll" ? D.CARDS[b.id] : b.kind === "weapon" ? D.WEAPONS[b.id] : D.RELICS[b.id];
          return { ...b, name: T.name, text: T.text, cost: T.cost ?? 0, use: T.use ?? null, quest: !!T.quest, cls: T.cls ?? null };
        }),
        weaponText: D.WEAPONS[me.weapon].text,
        freeReroll: me.freeReroll, styptic: me.styptic, deckDirty: me.deckDirty
      },
      mystery: g.mystery,
      nextEvent: next ? { at: next.at, label: next.kind === "call" || next.kind === "mutation" ? "點名或異變" : next.label } : null,
      timeline: g.timeline.map(t => ({ at: t.at, label: t.kind === "call" || t.kind === "mutation" ? "點名或異變" : t.label, done: t.done })),
      mutations: Object.entries(g.mutations).map(([id, left]) => ({ id, left, ...D.MUTATIONS[id] })),
      quests: g.quests.filter(q => q.accepted && !q.delivered).map(q => ({ id: q.id, room: q.room, text: q.text, progress: q.progress, need: q.need })),
      calls: g.calls.filter(c => !c.done && !c.failed).map(c => ({ room: c.room, deadline: c.deadline })),
      boss: { summoned: g.boss.summoned, votes: g.boss.votes, doorKnown: bossDoorKnown(), dead: g.boss.dead, evac: g.boss.evac },
      castLog: g.castLog.filter(c => c.round === g.round),
      log: g.log.slice(-40)
    };
  }
  function describeIntent(e) {
    const it = e.intent;
    const t = it.type === "phys" ? "物" : "魔";
    if (it.shape === "adjacent") return "相鄰 " + it.dmg + " " + t;
    if (it.shape === "tile") return "地格 " + it.dmg + " " + t;
    if (it.shape === "line") return "直線 " + it.range + "・" + it.dmg + " " + t;
    if (it.shape === "room") return "咀嚼全房 " + it.dmg + " " + t;
    return "";
  }

  generate();
  createPlayers();
  buildTimeline();
  log("你們在「" + g.layout + "」格局的宅邸玄關醒來。找到守燈夫人的門，全員同意後即可集合挑戰。", "event");
  startRound();

  return {
    state: g, command, view, forceEnd, releaseLocksFor,
    // 測試用的內部入口
    _test: { reveal: (roomId, seat) => reveal(g.rooms[roomId], g.players[seat]), spawnEnemy, hurtPlayer, tabooDown, maybeEndRound, startRound, reachable, intentTiles, telegraph, startBoss, I, X, Y, interior, freeTiles, enemiesIn, checkSettle, addMystery, dispatchTimeline }
  };
}

module.exports = { createGame, GameError };
