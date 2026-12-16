// 隨機機器人：用來壓測引擎（不是平衡模擬）
"use strict";
const { createGame } = require("../engine.cjs");

function botGame(seed, roster, rules = {}, maxRounds = 150) {
  const game = createGame({ seed, players: roster.map((cls, i) => ({ name: "P" + i, cls })), rules });
  const g = game.state;
  let n = 0;
  let r = seed * 7919 >>> 0;
  const rand = k => { r = (Math.imul(r ^ (r >>> 13), 1103515245) + 12345) >>> 0; return r % k; };
  const stats = { commands: 0, ok: 0 };
  while (g.phase === "play" && g.round <= maxRounds) {
    for (const p of g.players) {
      if (p.down || p.ended || g.phase !== "play") continue;
      const v = game.view(p.seat);
      const me = v.players[p.seat];
      const send = (type, args) => { stats.commands++; const res = game.command(p.seat, { game: g.gameId, round: g.round, id: "c" + (++n), type, args }); if (res.ok) stats.ok++; return res; };
      const near = v.enemies.filter(e => Math.abs(e.tile % g.W - me.tile % g.W) + Math.abs(Math.floor(e.tile / g.W) - Math.floor(me.tile / g.W)) <= 5);
      if (rand(4) === 0) send("reroll-all");
      send("confirm");
      for (let k = 0; k < 6 && g.phase === "play" && !p.ended; k++) {
        const slot = rand(3);
        const choice = rand(10);
        if (near.length && choice < 5) {
          const e = near[rand(near.length)];
          send("cast", { slot, tile: e.tile, enemy: e.id, player: rand(g.players.length) });
        } else if (choice < 7) {
          const reach = Object.keys(v.me.reach).map(Number);
          const unknown = reach.filter(t => v.tiles[t] === 9 || v.tiles[t] === 8);
          const pool = unknown.length && rand(2) ? unknown : reach;
          if (pool.length) send("move", { tile: pool[rand(pool.length)] });
        } else if (choice < 9) {
          for (const f of v.furniture) {
            const d = Math.abs(f.tile % g.W - me.tile % g.W) + Math.abs(Math.floor(f.tile / g.W) - Math.floor(me.tile / g.W));
            if (d === 1) { send(f.kind === "container" ? "search" : "interact", { furniture: f.id, gen: f.gen }); break; }
          }
          send(["service", "quest-accept", "quest-deliver"][rand(3)], { player: p.seat });
          if (v.me.bag.length) send("item", { uid: v.me.bag[rand(v.me.bag.length)].uid, player: p.seat, enemy: near[0]?.id, tile: me.tile });
        } else {
          if (v.boss.doorKnown && !v.boss.summoned && rand(3) === 0) send("vote", {});
        }
      }
      if (g.phase === "play" && !p.ended) send("end", {});
    }
  }
  return { result: g.result ?? "timeout", round: g.round, mystery: g.mystery, stats, boss: g.boss.summoned };
}
module.exports = { botGame };

if (require.main === module) {
  const rosters = [["witch", "sorcerer"], ["witch", "sorcerer", "miko"], ["miko", "miko", "witch", "sorcerer"], ["sorcerer", "sorcerer"]];
  const tally = {};
  for (let seed = 1; seed <= Number(process.argv[2] ?? 40); seed++) {
    const out = botGame(seed, rosters[seed % rosters.length], seed % 2 ? {} : { bossWin: "evacuate", passThroughAllies: false });
    tally[out.result] = (tally[out.result] ?? 0) + 1;
  }
  console.log(tally);
}
