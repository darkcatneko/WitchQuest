const vm = require("node:vm");

function createEngine(gameScript) {
  const app = {
    innerHTML: "",
    insertAdjacentHTML(_, html) { this.innerHTML += html; }
  };
  const placeholder = { focus() {} };
  const context = vm.createContext({
    witchQuestLan: {},
    document: {
      getElementById(id) { return id === "app" ? app : placeholder; },
      querySelector() { return null; },
      querySelectorAll() { return []; }
    }
  });
  vm.runInContext(gameScript, context, { filename: "魔女考驗_Gun.html" });
  const engine = vm.runInContext(`
    let displayedPending = null;

    function pendingPlayer() {
      return g.reaction?.p.i ?? g.modal?.removals?.[0]?.p.i ?? (g.modal ? g.turn : null);
    }

    function finishedWaiting() {
      if (g.phase !== "play" || g.modal || g.reaction || settle()) return;
      const remaining = g.players.filter(p => active(p) && !p.lanEnded);
      if (remaining.length) return;
      for (const p of g.players.filter(active)) pursue(p);
      enemyPhase();
    }

    Object.assign(lan, {
      startRound() {
        g.brokenShields.clear();
        for (const p of g.players) {
          p.lanUI = { selected: null, moveMode: false, inspectedRoom: null, targetId: null };
          p.lanEnded = !active(p);
          p.lanModal = null;
        }
        for (const field of ["selected", "moveMode", "inspectedRoom"]) {
          Object.defineProperty(g, field, {
            configurable: true,
            get: () => player().lanUI[field],
            set: value => { player().lanUI[field] = value; }
          });
        }
        Object.defineProperty(g, "target", {
          configurable: true,
          get: () => Math.max(0, monsters(player().pos).findIndex(m => m.id === player().lanUI.targetId)),
          set: index => { player().lanUI.targetId = monsters(player().pos)[index]?.id ?? null; }
        });
        for (const p of g.players.filter(active)) {
          g.turn = p.i;
          startTurn();
        }
        g.turn = Math.max(0, g.players.findIndex(active));
      },
      endTurn() {
        const p = player();
        p.discard.push(...p.hand);
        p.hand = [];
        p.lanUI.moveMode = false;
        p.lanEnded = true;
        log(playerName(p) + "結束本輪行動。");
      },
      canAct(p) {
        return active(p) && !p.lanEnded && displayedPending === null;
      },
      turnLabel(p) {
        if (displayedPending !== null && displayedPending !== p.i) {
          return "等待 " + playerName(g.players[displayedPending]) + " 完成選擇";
        }
        const remaining = g.players.filter(w => active(w) && !w.lanEnded).length;
        if (!active(p)) return playerName(p) + " 已倒下 · 尚有 " + remaining + " 人行動";
        return p.lanEnded ? "已結束回合 · 尚有 " + remaining + " 人行動" :
          "你是 " + playerName(p) + " · 尚有 " + remaining + " 人行動";
      }
    });

    ({
      roles: Object.keys(roles),
      dealSupplies() {
        return shuffle(Object.keys(supplies)).slice(0, 5).map(name => ({ name, ...supplies[name] }));
      },
      start(chosenRoles, startingSupplies) {
        setup = { count: chosenRoles.length, roles: Array.from(chosenRoles) };
        newGame(startingSupplies);
      },
      renderFor(index) {
        const previous = { turn: g.turn, modal: g.modal, reaction: g.reaction };
        displayedPending = pendingPlayer();
        lan.rendering = true;
        g.turn = index;
        if (displayedPending !== null && displayedPending !== index) {
          g.modal = null;
          g.reaction = null;
        } else if (displayedPending === null) {
          g.modal = player().lanModal;
        }
        try { render(); }
        finally {
          Object.assign(g, previous);
          lan.rendering = false;
          displayedPending = null;
        }
      },
      action(index, kind, arg) {
        const p = g.players[index], pending = pendingPlayer();
        if (!p || (pending !== null ? pending !== index :
          g.phase !== "play" || !active(p) || p.lanEnded)) return false;
        if (kind === "descend" && g.players.some(w => w.lanModal)) return false;
        g.turn = index;
        if (pending === null) {
          g.modal = p.lanModal;
          p.lanModal = null;
        }
        const accepted = sendAction(kind, arg);
        if (g.modal?.equipment || g.modal?.offers || (g.modal?.craft && g.modal.craft.tool !== "station")) {
          p.lanModal = g.modal;
          g.modal = null;
        }
        for (const w of g.players) {
          if (!active(w) || (w.lanModal?.equipment && monsters(w.pos).length)) w.lanModal = null;
        }
        if (accepted) finishedWaiting();
        return accepted;
      },
      clock() { return g.floor + ":" + g.round + ":" + g.phase; }
    })
  `, context, { filename: "lan-engine" });

  return {
    roles: Array.from(engine.roles),
    dealSupplies: engine.dealSupplies,
    start: engine.start,
    action: engine.action,
    clock: engine.clock,
    view(index) {
      engine.renderFor(index);
      return app.innerHTML;
    }
  };
}

module.exports = { createEngine };
