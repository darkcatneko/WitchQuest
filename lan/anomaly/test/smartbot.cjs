// 貪心機器人：探索、點燈、翻找、打怪，找到王門後集合。只用來確認整局能從開局走到結局，不代表真人難度。
"use strict";
const { createGame } = require("../engine.cjs");

function smartGame(seed, roster, rules = {}, maxRounds = 120) {
  const game = createGame({ seed, players: roster.map((cls, i) => ({ name: "P" + i, cls })), rules });
  const g = game.state;
  let n = 0;
  const W = g.W;
  const X = i => i % W, Y = i => Math.floor(i / W);
  const d = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b));
  const nb = i => [i - W, i + 1, i + W, i - 1];
  while (g.phase === "play" && g.round <= maxRounds) {
    const roundNow = g.round;
    for (const p of g.players) {
      if (g.phase !== "play" || g.round !== roundNow) break;
      if (p.down || p.ended) continue;
      const send = (type, args = {}) => game.command(p.seat, { game: g.gameId, round: g.round, id: "s" + (++n), type, args });
      let v = game.view(p.seat);
      send("confirm");
      const fight = () => {
        for (let k = 0; k < 3; k++) {
          v = game.view(p.seat);
          const me = v.players[p.seat];
          me.hand.forEach((h, slot) => {
            if (h.used) return;
            const foes = v.enemies.filter(e => d(e.tile, me.tile) <= 5).sort((a, b) => d(a.tile, me.tile) - d(b.tile, me.tile));
            if (h.target === "self") { if (foes.length || h.card === "M-01") send("cast", { slot }); return; }
            for (const e of foes) if (send("cast", { slot, tile: e.tile, enemy: e.id }).ok) break;
          });
        }
      };
      fight();
      // 救人
      v = game.view(p.seat);
      for (const q of v.players.filter(q => q.down && d(q.tile, p.tile) === 1)) send("rescue", { player: q.seat });
      // 互動
      for (const f of game.view(p.seat).furniture.filter(f => d(f.tile, p.tile) === 1)) {
        if ((f.kind === "lamp" || f.kind === "token") && !f.lit) send("interact", { furniture: f.id });
        if (f.kind === "rack") send("interact", { furniture: f.id });
        if (f.kind === "container" && !f.searched && p.cost >= 2) send("search", { furniture: f.id });
      }
      send("service", { player: p.seat }); send("quest-accept"); send("quest-deliver");
      if (p.hp < 12) for (const b of p.bag.filter(b => b.id === "IT02")) send("item", { uid: b.uid });
      v = game.view(p.seat);
      const explored = v.rooms.filter(r => r.status !== "unknown").length;
      if (v.boss.doorKnown && !v.boss.summoned && (explored >= 12 || g.mystery >= 60)) send("vote");
      if (g.boss.summoned) { fight(); send("end"); continue; }
      // 目標：未知入口、未點的燈、地上物、敵人
      v = game.view(p.seat);
      const goals = new Set();
      v.tiles.forEach((t, i) => { if (t === 9) goals.add(i); });
      for (const f of v.furniture) if (((f.kind === "lamp" || f.kind === "token") && !f.lit) || (f.kind === "container" && !f.searched)) nb(f.tile).forEach(i => goals.add(i));
      for (const k of Object.keys(v.ground)) goals.add(+k);
      for (const e of v.enemies) nb(e.tile).forEach(i => goals.add(i));
      const pass = i => v.tiles[i] && v.tiles[i] !== 0;
      const distMap = new Map(); const q = [];
      for (const gl of goals) if (pass(gl)) { distMap.set(gl, 0); q.push(gl); }
      while (q.length) { const c = q.shift(); if (v.tiles[c] === 9) { if (!goals.has(c)) continue; } for (const nx of nb(c)) if (pass(nx) && !distMap.has(nx) && v.tiles[nx] !== 9) { distMap.set(nx, distMap.get(c) + 1); q.push(nx); } }
      const reach = Object.keys(v.me.reach).map(Number);
      reach.sort((a, b) => (distMap.get(a) ?? 999) - (distMap.get(b) ?? 999) || v.me.reach[a] - v.me.reach[b]);
      if (reach.length && (distMap.get(reach[0]) ?? 999) < (distMap.get(p.tile) ?? 999)) send("move", { tile: reach[0] });
      fight();
      for (const f of game.view(p.seat).furniture.filter(f => d(f.tile, p.tile) === 1)) {
        if ((f.kind === "lamp" || f.kind === "token") && !f.lit) send("interact", { furniture: f.id });
        if (f.kind === "container" && !f.searched) send("search", { furniture: f.id });
      }
      if (g.phase === "play" && g.round === roundNow) send("end");
    }
  }
  return { result: g.result ?? "timeout", round: g.round, mystery: g.mystery, boss: g.boss.summoned, explored: g.rooms.filter(r => r.status !== "unknown").length, settled: g.rooms.filter(r => r.status === "settled").length, why: g.log.at(-1).text };
}
module.exports = { smartGame };
if (require.main === module) {
  const rosters = { 2: ["witch", "sorcerer"], 3: ["witch", "sorcerer", "miko"], 4: ["witch", "sorcerer", "miko", "miko"] };
  for (const size of [2, 3, 4]) {
    const tally = {}, rounds = [];
    for (let seed = 1; seed <= 30; seed++) {
      const o = smartGame(seed * 13 + size, rosters[size]);
      tally[o.result] = (tally[o.result] ?? 0) + 1;
      if (o.result === "won") rounds.push(o.round);
      if (seed <= 2) console.log(size, JSON.stringify(o));
    }
    rounds.sort((a, b) => a - b);
    console.log(size + " 人", tally, "勝局中位輪數", rounds[Math.floor(rounds.length / 2)]);
  }
}
