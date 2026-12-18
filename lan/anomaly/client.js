// WitchQuest Anomaly 0.1｜瀏覽器客戶端
// 只負責顯示與送指令；所有結算都在房主的主機上。
"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const root = $("root");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TOKEN_KEY = "witchquest-anomaly-token:" + location.host;
  let token = localStorage.getItem(TOKEN_KEY);
  let state = null, events = null, cmdCounter = 0;
  const ui = { selected: null, armed: null, tileSize: 18, mode: null };
  const COLORS = ["#6aa7e8", "#e8a06a", "#7fd18b", "#d78be0"];
  const FGLYPH = { F01: "抽", F02: "書", F03: "武", F04: "箱", F05: "奇", F06: "藥", F07: "櫥", F08: "桌", F09: "燈", F11: "架", F12: "信", F15: "提" };

  function say(text, error = false) {
    const m = $("message");
    m.textContent = text || "";
    m.className = error ? "error" : "";
  }

  async function post(path, body) {
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json().catch(() => ({ error: "主機沒有回應。" }));
    if (response.status === 401) { localStorage.removeItem(TOKEN_KEY); token = null; state = null; render(); }
    return { status: response.status, data };
  }

  function connect() {
    if (events) events.close();
    if (!token) return render();
    events = new EventSource("/events?token=" + encodeURIComponent(token));
    events.onmessage = e => { state = JSON.parse(e.data); render(); };
    events.onerror = () => {
      say("與主機的連線中斷，正在重試…", true);
      fetch("/lobby", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, kind: "status" }) })
        .then(r => { if (r.status === 401) { localStorage.removeItem(TOKEN_KEY); token = null; events.close(); render(); } })
        .catch(() => {});
    };
    events.onopen = () => say("");
  }

  // 指令帶有（局、輪、指令 ID）。網路失敗時以同一個 ID 重送，主機會回傳原本的結果。
  async function cmd(type, args = {}) {
    const g = state?.game;
    if (!g) return;
    const command = { game: g.gameId, round: g.round, id: g.seat + "-" + Date.now().toString(36) + "-" + (++cmdCounter), type, args };
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { data } = await post("/cmd", { token, cmd: command });
        if (data.state) { state = data.state; }
        if (data.ok === false || data.error) say(data.error, true); else say("");
        render();
        return data;
      } catch {
        await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
      }
    }
    say("送不出去，請確認還連得到房主的電腦。", true);
  }
  async function lobby(kind, extra = {}) {
    const { data } = await post("/lobby", { token, kind, ...extra });
    if (data.error) say(data.error, true); else say("");
    if (data.state) state = data.state;
    if (data.left) { localStorage.removeItem(TOKEN_KEY); token = null; state = null; if (events) events.close(); }
    render();
  }

  // ---------- 大廳 ----------
  function renderJoin() {
    $("hdr").textContent = "區網試玩版";
    root.innerHTML = `
      <div class="lobby panel">
        <h2>加入房間</h2>
        <p class="hint">房間代碼顯示在房主電腦的黑色視窗裡。2～4 人，同一職業可以重複。</p>
        <label>房間代碼</label><input id="code" inputmode="numeric" maxlength="6" autocomplete="off">
        <label>你的名字</label><input id="name" maxlength="12" autocomplete="off">
        <label>職業</label>
        <div class="classes">
          <label><input type="radio" name="cls" value="witch" checked>魔女<br><span class="hint">火球蓄發、增幅詠唱。事先封住敵人會經過的地格。</span></label>
          <label><input type="radio" name="cls" value="sorcerer">術士<br><span class="hint">虛弱符、引爆符。全隊共用敵人身上的符。</span></label>
          <label><input type="radio" name="cls" value="miko">巫女<br><span class="hint">紙人式神、號令。紙人下輪起每輪自動攻擊。</span></label>
        </div>
        <div class="actions"><button class="primary" id="join">加入</button></div>
      </div>`;
    $("name").value = localStorage.getItem("witchquest-anomaly-name") || "";
    $("join").onclick = async () => {
      const cls = root.querySelector("input[name=cls]:checked").value;
      localStorage.setItem("witchquest-anomaly-name", $("name").value);
      const { data } = await post("/join", { code: $("code").value.trim(), name: $("name").value.trim(), cls });
      if (data.error) return say(data.error, true);
      token = data.token;
      localStorage.setItem(TOKEN_KEY, token);
      state = data.state;
      connect();
      render();
    };
  }

  function renderLobby() {
    const L = state.lobby;
    $("hdr").innerHTML = "房間代碼 <b>" + esc(L.code) + "</b>";
    const r = L.rules;
    root.innerHTML = `
      <div class="lobby">
        <div class="panel">
          <h2>等待開局（${L.players.length}/4）</h2>
          <div class="team">${L.players.map(p => `<div><span style="color:${COLORS[p.index]}">● ${esc(p.name)}</span><span>${esc(p.clsName)}${p.online ? "" : " · 離線"}${p.index === L.players[0]?.index ? " · 房主" : ""}</span></div>`).join("")}</div>
          <label>換職業</label>
          <select id="cls">${L.classes.map(c => `<option value="${c.id}" ${L.players.find(p => p.index === L.you)?.cls === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
          <p class="hint">起始牌庫：魔力放出 ×4、結界術 ×4，加上兩張職業牌。每輪抽 3 張，三張都能分開選目標、免 Cost 施放。</p>
        </div>
        <div class="panel">
          <h2>待確認規則（房主可切換）</h2>
          <label><input type="checkbox" id="r17" ${r.passThroughAllies ? "checked" : ""} ${L.host ? "" : "disabled"}> R17 移動可穿過隊友（不能停在隊友格）</label>
          <label><input type="checkbox" id="r18" ${r.rerollUsedSlots ? "checked" : ""} ${L.host ? "" : "disabled"}> R18 允許重抽已施放的牌位（預設關：每牌位每輪一次）</label>
          <label><input type="checkbox" id="rc" ${r.confirmHand ? "checked" : ""} ${L.host ? "" : "disabled"}> 施法前先按「確定這三張」（確定後本輪不能重抽）</label>
          <label>R21 終局：<select id="r21" ${L.host ? "" : "disabled"}>
            <option value="instant" ${r.bossWin === "instant" ? "selected" : ""}>擊敗守燈夫人立即勝利</option>
            <option value="evacuate" ${r.bossWin === "evacuate" ? "selected" : ""}>擊敗後全員回玄關才勝利</option>
          </select></label>
        </div>
        <div class="actions">
          ${L.host ? `<button class="primary" id="start" ${L.players.length < L.minPlayers ? "disabled" : ""}>開始遊戲</button>` : `<span class="hint">等待房主開局…</span>`}
          <button id="leave">離開座位</button>
        </div>
      </div>`;
    $("cls").onchange = e => lobby("class", { cls: e.target.value });
    if (L.host) {
      const rules = () => lobby("rules", { rules: { passThroughAllies: $("r17").checked, rerollUsedSlots: $("r18").checked, bossWin: $("r21").value, confirmHand: $("rc").checked } });
      $("rc").onchange = rules;
      $("r17").onchange = rules; $("r18").onchange = rules; $("r21").onchange = rules;
      $("start").onclick = () => lobby("start");
    }
    $("leave").onclick = () => lobby("leave");
  }

  // ---------- 遊戲 ----------
  const g = () => state.game;
  const me = () => g().players[g().seat];
  const X = i => i % g().W, Y = i => Math.floor(i / g().W);
  const dist = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b));
  const roomAtTile = i => g().rooms.find(r => X(i) >= r.x0 && X(i) < r.x0 + 7 && Y(i) >= r.y0 && Y(i) < r.y0 + 7);

  function renderGame() {
    const G = g(), M = me();
    const nextLabel = G.nextEvent ? `下個事件 <b>${G.nextEvent.at}</b>（${esc(G.nextEvent.label)}）` : "";
    $("hdr").innerHTML = `第 <b>${G.round}</b> 輪 · 神祕值 <b>${G.mystery}</b> · ${nextLabel} · 格局「${esc(G.layout)}」` +
      G.mutations.map(m => ` · <span class="pill red">異變 ${esc(m.name)} 剩 ${m.left} 輪</span>`).join("");
    const canAct = G.phase === "play" && !M.ended && !M.down;
    const remaining = G.players.filter(p => !p.down && !p.ended).length;
    const myRoom = roomAtTile(M.tile);
    const needConfirm = G.rules.confirmHand && !M.confirmed;
    root.innerHTML = `
      <main>
        <section>
          ${G.phase === "over" ? `<div class="banner ${G.result}">${G.result === "won" ? "勝利！" : "失敗"} ${esc(G.resultText ?? "")} ${state.lobby.host ? `<button id="reset">回到大廳</button>` : ""}</div>` : ""}
          <div id="mapWrap"><canvas id="map"></canvas></div>
          <div class="legend">藍框：本輪可走到的格子 · 紅色：敵人預告會打到的格子（隨你們走位即時更新） · 橘圈：火球落點 · 黃點：地上物品 · 字：家具（燈／信＝機關、架＝把物件放回、抽／書／武／箱／奇／藥＝可翻找、櫥／桌＝掩體）</div>
          <div class="panel"><h2>神祕值時間軸（點名前不公開候選房）</h2><div class="timeline">${G.timeline.map(t => `<span class="${t.done ? "done" : G.nextEvent && t.at === G.nextEvent.at && !t.done ? "next" : ""}">${t.at} ${esc(t.label)}</span>`).join("")}</div></div>
          <div class="panel"><h2>紀錄</h2><div id="log">${G.log.slice().reverse().map(l => `<div class="${l.kind}">[${l.round}] ${esc(l.text)}</div>`).join("")}</div></div>
        </section>
        <aside>
          <div class="panel">
            <h2>${esc(M.name)}（${esc(M.clsName)}）${M.down ? ' <span class="pill red">倒地</span>' : M.ended ? ' <span class="pill">已結束本輪</span>' : ""}</h2>
            <div class="bars">
              <span>HP <b>${M.hp}/${M.maxHp}</b></span><span>盾 <b>${M.shield}</b></span><span>結界 <b>${M.ward}</b></span>
              <span>步數 <b>${M.move}</b></span><span>Cost <b>${M.cost}</b></span>
              ${M.amp > 1 ? `<span class="pill gold">增幅 ×${M.amp}</span>` : ""}${M.papers ? `<span class="pill">紙人 ${M.papers}</span>` : ""}
            </div>
            <div class="hint">武器：${esc(M.weaponName)}——${esc(G.me.weaponText)}</div>
            ${M.relics.length ? `<div class="hint">遺物：${M.relics.map(r => `<span class="pill" title="${esc(r.text)}">${esc(r.name)}</span>`).join("")}</div>` : ""}
          </div>
          <div class="panel">
            <h2>卷軸（第 ${M.seq} 次施法已完成 · 牌庫剩 ${G.me.drawLeft} · 棄牌 ${G.me.discard}${G.me.deckDirty ? " · 換裝下輪生效" : ""}）</h2>
            <div class="cards">${M.hand.map((h, k) => `
              <div class="card ${h.used ? "used" : ""} ${ui.armed?.kind === "card" && ui.armed.slot === k ? "armed" : ""}">
                <div class="name">${esc(h.name)}</div>
                <div class="text">${esc(h.text)}</div>
                <div class="row">
                  <button data-cast="${k}" ${!canAct || h.used || needConfirm ? "disabled" : ""}>${h.target === "self" ? "施放" : ui.armed?.kind === "card" && ui.armed.slot === k ? "取消" : "選目標"}</button>
                  <button data-reroll="${k}" ${!canAct || M.confirmed || (h.used && !G.rules.rerollUsedSlots) ? "disabled" : ""} title="1 Cost 從剩餘牌池換一張">重抽</button>
                </div>
              </div>`).join("")}</div>
            ${G.rules.confirmHand ? `<div class="actions">
              <button id="rerollAll" ${!canAct || M.confirmed ? "disabled" : ""} title="把未使用的牌放回牌池再抽，可能抽回原牌">全部重抽（1 Cost）</button>
              <button id="confirmHand" class="primary" ${!canAct || M.confirmed ? "disabled" : ""}>${M.confirmed ? "已確定這三張" : "確定這三張"}</button>
            </div>${needConfirm && canAct ? '<div class="hint">先決定要不要重抽，按「確定這三張」後才能施放；確定後本輪不能再重抽。</div>' : ""}` : `<div class="actions"><button id="rerollAll" ${!canAct ? "disabled" : ""}>全部重抽（1 Cost）</button></div>`}
            ${ui.armed ? `<div class="hint" style="margin-top:6px">點地圖選目標（${esc(targetHint(ui.armed.target))}），或按 Esc 取消。</div>` : ""}
          </div>
          <div class="panel" id="tilePanel">${renderTilePanel()}</div>
          ${myRoom && myRoom.status !== "unknown" ? `<div class="panel">${renderRoomPanel(myRoom, canAct)}</div>` : ""}
          ${renderBossPanel()}
          <div class="panel"><h2>背包</h2><div class="list">${renderBag(canAct)}</div></div>
          <div class="panel"><h2>隊伍（尚有 ${remaining} 人行動）</h2><div class="team">${G.players.map(p => {
            const off = state.lobby.players.find(x => x.index === p.seat)?.online === false;
            return `<div><span style="color:${COLORS[p.seat]}">● ${esc(p.name)} <span class="hint">${esc(p.clsName)}</span></span><span>${p.hp}/${p.maxHp} HP · 盾 ${p.shield} · ${p.down ? '<span class="pill red">倒地</span>' : p.ended ? '<span class="pill">已結束</span>' : '<span class="pill green">行動中</span>'}${off ? ' <span class="pill red">離線</span>' : ""}${off && state.lobby.host && !p.ended && G.phase === "play" ? ` <button data-force="${p.seat}">代結束</button>` : ""}</span></div>`;
          }).join("")}</div>
          ${G.quests.length || G.calls.length ? `<div class="hint" style="margin-top:6px">${G.quests.map(q => `委託：${esc(G.rooms[q.room].name)}——${esc(q.text)}（${q.progress}/${q.need}）`).join("<br>")}${G.calls.map(c => `<br><span style="color:var(--red)">點名：${esc(G.rooms[c.room].name)}（紅框），第 ${c.deadline} 輪結束前有人進房即可解除</span>`).join("")}</div>` : ""}
          </div>
          <button id="endTurn" class="primary" ${canAct ? "" : "disabled"}>${M.down ? "倒地中，等待救援" : M.ended ? `已結束，等待其他 ${remaining} 人` : "結束本輪"}</button>
          <p class="hint">全員結束後，敵人依預告行動。斷線後用同一個瀏覽器重新打開網址即可回到座位。</p>
        </aside>
      </main>`;
    bindGame(canAct);
    drawMap();
  }

  function targetHint(t) {
    return { line: "上下左右直線上的任一格", tile: "已揭露的地格", cross: "十字範圍中心", enemy: "同房的敵人", ally: "友方（可選自己）", downed: "倒地的隊友", furniture: "相鄰家具", search: "可翻找的家具", lamp: "相鄰燈具" }[t] ?? "";
  }

  function renderTilePanel() {
    const G = g(), t = ui.selected;
    if (t == null) return `<h2>地圖檢視</h2><div class="hint">點地圖上的格子查看內容。點藍框格子可以移動。</div>`;
    const room = roomAtTile(t);
    const parts = [];
    if (room) {
      if (room.status === "unknown") parts.push(`<b>未知房間</b>${room.boss ? '（守燈夫人的門）' : ""}<div class="hint">${room.hint ? "門外：「" + esc(room.hint) + "」" : "還沒有人靠近過。"}</div>`);
      else parts.push(roomSummary(room));
    } else if (G.tiles[t] === 2) parts.push("<b>門</b>");
    const f = G.furniture.find(f => f.tile === t && !f.destroyed);
    if (f) parts.push(`<div><b>${esc(f.name)}</b> <span class="hint">「${esc(f.hint)}」 HP ${f.hp}/${f.maxHp}${f.kind === "container" ? (f.searched ? " · 已翻過" : "") : ""}${f.kind === "lamp" || f.kind === "token" ? (f.lit ? " · 已完成" : " · 未完成") : ""}${f.lockBy != null ? " · 被 " + esc(G.players[f.lockBy].name) + " 使用中" : ""}</span></div>`);
    const e = G.enemies.find(e => e.tile === t);
    if (e) parts.push(`<div><b style="color:var(--red)">${esc(e.name)}</b> HP ${e.hp}/${e.maxHp} · 物防 ${e.pdef} · 魔防 ${e.mdef}${e.sigils ? " · 符 " + e.sigils : ""}${e.weak ? " · 虛弱 " + e.weak : ""}${e.trial ? " · 考驗" : ""}<div class="hint">預告：${e.intent ? esc(e.intent.label) + (e.intent.target != null ? "（鎖定 " + esc(G.players[e.intent.target]?.name) + " 所在方向／格子）" : "") : "沒有攻擊預告"}</div></div>`);
    const p = G.players.find(p => p.tile === t);
    if (p) parts.push(`<div><b style="color:${COLORS[p.seat]}">${esc(p.name)}</b> ${p.hp}/${p.maxHp} HP${p.down ? " · 倒地" : ""}</div>`);
    const items = G.ground[t];
    if (items) parts.push(`<div>地上：${items.map(i => esc(i.name)).join("、")}（走到這格自動拾起）</div>`);
    const M = me(), canAct = G.phase === "play" && !M.ended && !M.down;
    const acts = [];
    if (canAct && G.me.reach[t] != null) acts.push(`<button class="primary" data-move="${t}">移動到這裡（${G.me.reach[t]} 步）</button>`);
    if (canAct && f && dist(f.tile, M.tile) === 1) {
      if (f.kind === "container" && !f.searched) acts.push(`<button data-search="${f.id}" data-gen="${f.gen}">翻找（1 Cost，神祕值 +1）</button>`);
      if (((f.kind === "lamp" || f.kind === "token") && !f.lit) || f.kind === "rack") acts.push(`<button data-interact="${f.id}">${f.kind === "lamp" ? "操作燈具" : f.kind === "token" ? "操作信物" : "放回物件"}（1 Cost）</button>`);
    }
    if (canAct && p && p.down && dist(p.tile, M.tile) === 1) acts.push(`<button data-rescue="${p.seat}">救起（2 Cost，回到 3 HP）</button>`);
    return `<h2>地圖檢視</h2>${parts.join("") || '<div class="hint">空地</div>'}${acts.length ? `<div class="actions">${acts.join("")}</div>` : ""}`;
  }

  function roomSummary(room) {
    const st = room.status === "settled" ? (room.outOfControl ? '<span class="pill red">失控</span>' : '<span class="pill green">已安定</span>') : '<span class="pill">已揭露</span>';
    return `<div><b>${esc(room.name)}</b> ${room.danger ? `<span class="pill">危險 ${room.danger}</span>` : ""} ${st}${room.suspended ? ' <span class="pill red">熄燈中</span>' : ""}</div>
      ${room.kind === "anomaly" ? `<div class="hint">「${esc(room.hint)}」</div>` : ""}
      ${room.mech && room.status !== "settled" ? `<div class="hint">安定條件：${esc(room.mech.text)}（${room.mech.done}/${room.mech.need}）</div>` : ""}
      ${room.call ? `<div style="color:var(--red)">被點名：${esc(room.call.text)}。第 ${room.call.deadline} 輪結束前有人進房就會解除；逾期：${esc(room.call.overdue)}</div>` : ""}
      ${room.taboo ? `<div class="hint" style="color:${room.taboo.zero ? "var(--red)" : "var(--gold)"}">禁忌 ${room.taboo.value}/${room.taboo.init}：${esc(room.taboo.text)}</div>` : ""}`;
  }

  function renderRoomPanel(room, canAct) {
    const acts = [];
    if (room.service && room.status === "settled") {
      acts.push(`<button data-service ${!canAct || room.service.used || room.service.lost ? "disabled" : ""}>服務：${esc(room.service.text)}（1 Cost${room.service.used ? "，已用" : room.service.lost ? "，已失效" : ""}）</button>`);
    }
    if (room.quest && !room.quest.accepted) acts.push(`<button data-quest="accept" ${canAct ? "" : "disabled"}>承接委託：${esc(room.quest.text)}</button>`);
    if (room.quest && room.quest.accepted && !room.quest.delivered) acts.push(`<button data-quest="deliver" ${canAct ? "" : "disabled"}>交付委託（${room.quest.progress}/${room.quest.need}）</button>`);
    return `<h2>所在房間</h2>${roomSummary(room)}${acts.length ? `<div class="actions">${acts.join("")}</div>` : ""}`;
  }

  function renderBossPanel() {
    const G = g(), b = G.boss;
    if (!b.doorKnown || b.summoned) return b.evac ? `<div class="panel"><h2>撤離</h2><div>守燈夫人倒下了。全員回到玄關即可勝利。</div></div>` : "";
    const voted = b.votes.includes(G.seat);
    const need = G.players.filter(p => !p.down).length;
    return `<div class="panel"><h2>守燈夫人的門已找到</h2><div class="hint">全員同意後立即集合到王房（不花 Cost）。王戰中神祕值照常累積。</div>
      <div class="actions"><button class="${voted ? "" : "primary"}" id="vote" ${G.phase === "play" && !me().down ? "" : "disabled"}>${voted ? "取消同意" : "同意集合挑戰"}（${b.votes.length}/${need}）</button></div></div>`;
  }

  function renderBag(canAct) {
    const G = g(), bag = G.me.bag;
    if (!bag.length) return '<div class="hint">空的</div>';
    const mates = G.players.filter(p => p.seat !== G.seat && dist(p.tile, me().tile) === 1);
    return bag.map(b => {
      const label = { item: "道具", scroll: "卷軸", weapon: "武器", relic: "遺物" }[b.kind];
      const btns = [];
      if (b.kind === "item" && !b.quest) btns.push(`<button data-use="${b.uid}" ${canAct && me().cost >= b.cost ? "" : "disabled"}>${ui.armed?.kind === "item" && ui.armed.uid === b.uid ? "取消" : "使用"}${b.cost ? "（" + b.cost + "）" : ""}</button>`);
      if (b.kind === "scroll") btns.push(`<button data-equip-scroll="${b.uid}" ${canAct && me().cost >= 1 ? "" : "disabled"}>裝入武器（1）</button>`);
      if (b.kind === "weapon") btns.push(`<button data-equip-weapon="${b.uid}" ${canAct && me().cost >= 1 && b.cls === me().cls ? "" : "disabled"}>換上（1）</button>`);
      if (mates.length) btns.push(`<select data-give="${b.uid}" ${canAct ? "" : "disabled"}><option value="">交給…</option>${mates.map(p => `<option value="${p.seat}">${esc(p.name)}</option>`).join("")}</select>`);
      return `<div><span title="${esc(b.text)}"><span class="hint">${label}</span> ${esc(b.name)}<br><span class="hint">${esc(b.text)}</span></span><span>${btns.join(" ")}</span></div>`;
    }).join("") + `<div class="hint">武器卷軸（${G.me.deck.length}/10）：${G.me.deck.map(c => esc(c.name)).join("、")}</div>`;
  }

  function bindGame() {
    root.querySelectorAll("[data-cast]").forEach(b => b.onclick = () => {
      const k = +b.dataset.cast, h = me().hand[k];
      if (h.target === "self") return cmd("cast", { slot: k });
      ui.armed = ui.armed?.kind === "card" && ui.armed.slot === k ? null : { kind: "card", slot: k, target: h.target };
      render();
    });
    root.querySelectorAll("[data-reroll]").forEach(b => b.onclick = () => cmd("reroll", { slot: +b.dataset.reroll }));
    root.querySelectorAll("[data-move]").forEach(b => b.onclick = () => { ui.selected = null; cmd("move", { tile: +b.dataset.move }); });
    root.querySelectorAll("[data-search]").forEach(b => b.onclick = () => cmd("search", { furniture: +b.dataset.search, gen: +b.dataset.gen }));
    root.querySelectorAll("[data-interact]").forEach(b => b.onclick = () => cmd("interact", { furniture: +b.dataset.interact }));
    root.querySelectorAll("[data-rescue]").forEach(b => b.onclick = () => cmd("rescue", { player: +b.dataset.rescue }));
    root.querySelectorAll("[data-service]").forEach(b => b.onclick = () => {
      const room = roomAtTile(me().tile);
      if (room.def === "RM17" || room.def === "RM04") { ui.armed = { kind: "service", target: "ally" }; say(room.def === "RM17" ? "點地圖上同房的一名玩家，讓對方回滿 HP。" : "點地圖上同房的一名玩家，讓對方得 2 結界。"); render(); }
      else cmd("service");
    });
    root.querySelectorAll("[data-quest]").forEach(b => b.onclick = () => cmd(b.dataset.quest === "accept" ? "quest-accept" : "quest-deliver"));
    if ($("rerollAll")) $("rerollAll").onclick = () => cmd("reroll-all");
    if ($("confirmHand")) $("confirmHand").onclick = () => cmd("confirm");
    root.querySelectorAll("[data-use]").forEach(b => b.onclick = () => {
      const item = g().me.bag.find(x => x.uid === +b.dataset.use);
      if (item.use === "self") return cmd("item", { uid: item.uid });
      ui.armed = ui.armed?.kind === "item" && ui.armed.uid === item.uid ? null : { kind: "item", uid: item.uid, target: item.use };
      render();
    });
    root.querySelectorAll("[data-equip-scroll]").forEach(b => b.onclick = () => {
      const deck = g().me.deck;
      let replace;
      if (deck.length >= 10) {
        const names = deck.map((c, k) => (k + 1) + ". " + c.name).join("\n");
        const pick = prompt("武器已裝滿 10 張，輸入要換下的編號：\n" + names);
        if (!pick) return;
        replace = deck[+pick - 1]?.id;
      }
      cmd("equip-scroll", { uid: +b.dataset.equipScroll, replace });
    });
    root.querySelectorAll("[data-equip-weapon]").forEach(b => b.onclick = () => cmd("equip-weapon", { uid: +b.dataset.equipWeapon }));
    root.querySelectorAll("[data-give]").forEach(s => s.onchange = () => { if (s.value !== "") cmd("give", { uid: +s.dataset.give, player: +s.value }); });
    root.querySelectorAll("[data-force]").forEach(b => b.onclick = () => lobby("force-end", { seat: +b.dataset.force }));
    if ($("endTurn")) $("endTurn").onclick = () => { ui.armed = null; cmd("end"); };
    if ($("vote")) $("vote").onclick = () => cmd("vote");
    if ($("reset")) $("reset").onclick = () => lobby("reset");
    const canvas = $("map");
    canvas.onclick = ev => {
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor((ev.clientX - rect.left) / ui.tileSize), y = Math.floor((ev.clientY - rect.top) / ui.tileSize);
      if (x < 0 || y < 0 || x >= g().W || y >= g().H) return;
      clickTile(y * g().W + x);
    };
  }

  function clickTile(t) {
    const G = g(), a = ui.armed;
    if (a) {
      const enemy = G.enemies.find(e => e.tile === t);
      const player = G.players.find(p => p.tile === t);
      const furn = G.furniture.find(f => f.tile === t && !f.destroyed);
      const args = {};
      if (["line", "tile", "cross"].includes(a.target)) args.tile = t;
      if (a.target === "enemy") { if (!enemy) return say("請點一名敵人。", true); args.enemy = enemy.id; }
      if (["ally", "downed"].includes(a.target)) { if (!player) return say("請點一名玩家。", true); args.player = player.seat; }
      if (["furniture", "search", "lamp"].includes(a.target)) { if (!furn) return say("請點一件家具。", true); args.furniture = furn.id; }
      ui.armed = null;
      if (a.kind === "card") return cmd("cast", { slot: a.slot, ...args });
      if (a.kind === "item") return cmd("item", { uid: a.uid, ...args });
      if (a.kind === "service") return cmd("service", args);
    }
    ui.selected = t;
    // 選取相鄰可翻找的家具時先取得鎖，讓隊友看到「使用中」
    const f = G.furniture.find(f => f.tile === t && !f.destroyed && f.kind === "container" && !f.searched);
    const M = me();
    if (f && dist(f.tile, M.tile) === 1 && !M.ended && !M.down && G.phase === "play") {
      if (f.lockBy == null) cmd("lock", { furniture: f.id });
    } else if (M.lock != null && !M.ended && !M.down && G.phase === "play") cmd("unlock");
    render();
  }

  function drawMap() {
    const G = g(), canvas = $("map"), wrap = $("mapWrap");
    const size = Math.max(14, Math.min(32, Math.floor((wrap.clientWidth - 2) / G.W)));
    ui.tileSize = size;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = G.W * size * dpr; canvas.height = G.H * size * dpr;
    canvas.style.width = G.W * size + "px"; canvas.style.height = G.H * size + "px";
    const c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = "#0d0b10"; c.fillRect(0, 0, G.W * size, G.H * size);
    const roomById = new Map(G.rooms.map(r => [r.id, r]));
    for (let i = 0; i < G.tiles.length; i++) {
      const t = G.tiles[i]; if (!t) continue;
      const x = X(i) * size, y = Y(i) * size;
      let color = "#1b1820";
      if (t === 9) color = "#221d28";
      else {
        const room = roomAtTile(i);
        color = room.status === "settled" ? (room.outOfControl ? "#3a2a2e" : "#26332b") : room.kind === "boss" ? "#3a2533" : "#2d2836";
      }
      c.fillStyle = color; c.fillRect(x + 0.5, y + 0.5, size - 1, size - 1);
    }
    // 牆：已知格與不同房間相鄰、且沒有門的邊
    const doorSet = new Set(G.doors.map(([a, b]) => Math.min(a, b) + "-" + Math.max(a, b)));
    c.strokeStyle = "#8a7d99"; c.lineWidth = 3; c.lineCap = "square";
    c.beginPath();
    for (let i = 0; i < G.tiles.length; i++) {
      if (!G.tiles[i] || G.tiles[i] === 9) continue;
      const r0 = roomAtTile(i), x = X(i), y = Y(i);
      const sides = [[0, -1, x, y, x + 1, y], [1, 0, x + 1, y, x + 1, y + 1], [0, 1, x, y + 1, x + 1, y + 1], [-1, 0, x, y, x, y + 1]];
      for (const [dx, dy, ax, ay, bx, by] of sides) {
        const nx = x + dx, ny = y + dy;
        const out = nx < 0 || ny < 0 || nx >= G.W || ny >= G.H;
        const n = ny * G.W + nx;
        if (!out && roomAtTile(n) === r0) continue;
        if (!out && doorSet.has(Math.min(i, n) + "-" + Math.max(i, n))) continue;
        c.moveTo(ax * size, ay * size); c.lineTo(bx * size, by * size);
      }
    }
    c.stroke();
    // 門：牆上的開口
    c.strokeStyle = "#c08a4a"; c.lineWidth = 3;
    for (const [a, b] of G.doors) {
      const ax = X(a), ay = Y(a), bx = X(b), by = Y(b);
      c.beginPath();
      if (ay === by) { const wx = Math.max(ax, bx) * size; c.moveTo(wx, (ay + .15) * size); c.lineTo(wx, (ay + .3) * size); c.moveTo(wx, (ay + .7) * size); c.lineTo(wx, (ay + .85) * size); }
      else { const wy = Math.max(ay, by) * size; c.moveTo((ax + .15) * size, wy); c.lineTo((ax + .3) * size, wy); c.moveTo((ax + .7) * size, wy); c.lineTo((ax + .85) * size, wy); }
      c.stroke();
    }
    // 點名：紅色邊框
    for (const call of G.calls) {
      const r = G.rooms[call.room];
      c.strokeStyle = "#ff4a4a"; c.lineWidth = 4;
      c.strokeRect(r.x0 * size + 3, r.y0 * size + 3, 7 * size - 6, 7 * size - 6);
    }
    // 未知房：門外提示
    c.textAlign = "center"; c.textBaseline = "middle";
    for (const r of roomById.values()) {
      const cx = (r.x0 + 3.5) * size, cy = (r.y0 + 3.5) * size;
      if (r.status === "unknown") {
        if (r.hint) { c.fillStyle = r.boss ? "#e8c46a" : "#6d6378"; c.font = `${size * 1.4}px sans-serif`; c.fillText(r.boss ? "王" : "？", cx, cy); }
      } else {
        c.fillStyle = "rgba(236,230,242,.4)"; c.font = `${Math.max(10, size * 0.5)}px sans-serif`; c.textAlign = "left";
        c.fillText(r.name + (r.danger ? " " + r.danger : ""), r.x0 * size + 4, (r.y0 + 0.35) * size);
        c.textAlign = "center";
      }
    }
    // 可走範圍
    const M = me();
    if (!ui.armed) {
      c.strokeStyle = "rgba(106,167,232,.7)"; c.lineWidth = 1;
      for (const k of Object.keys(G.me.reach)) { const i = +k; c.strokeRect(X(i) * size + 2.5, Y(i) * size + 2.5, size - 5, size - 5); }
    }
    // 敵方預告
    for (const e of G.enemies) {
      if (!e.intent) continue;
      for (const i of e.intent.tiles) {
        c.fillStyle = "rgba(224,96,90,.33)"; c.fillRect(X(i) * size + 1, Y(i) * size + 1, size - 2, size - 2);
      }
    }
    // 火球
    for (const p of G.players) for (const fb of p.fireballs) {
      c.strokeStyle = "#f0903a"; c.lineWidth = 2; c.beginPath(); c.arc((X(fb.tile) + .5) * size, (Y(fb.tile) + .5) * size, size * .42, 0, 7); c.stroke();
    }
    // 地上物品
    for (const k of Object.keys(G.ground)) { const i = +k; c.fillStyle = "#e8c46a"; c.beginPath(); c.arc((X(i) + .78) * size, (Y(i) + .22) * size, size * .13, 0, 7); c.fill(); }
    // 家具
    c.font = `${size * 0.62}px sans-serif`;
    for (const f of G.furniture) {
      if (f.destroyed) continue;
      const x = X(f.tile) * size, y = Y(f.tile) * size;
      c.fillStyle = f.kind === "lamp" || f.kind === "token" ? (f.lit ? "#c9a54a" : "#5b4a2a") : f.kind === "cover" ? "#4b4253" : f.kind === "rack" ? "#5c4a6e" : f.kind === "lantern" ? "#8a6a2a" : f.searched ? "#3b3540" : "#5a4630";
      c.fillRect(x + 2, y + 2, size - 4, size - 4);
      c.fillStyle = f.searched ? "#8a8194" : "#f3e7d0";
      c.fillText(FGLYPH[f.type] ?? "?", x + size / 2, y + size / 2 + 1);
      if (f.lockBy != null) { c.strokeStyle = COLORS[f.lockBy]; c.lineWidth = 2; c.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3); }
    }
    // 敵人
    for (const e of G.enemies) {
      const x = (X(e.tile) + .5) * size, y = (Y(e.tile) + .5) * size;
      c.fillStyle = e.boss ? "#c0392b" : e.trial ? "#b03060" : "#8e3a3a";
      c.beginPath(); c.arc(x, y, size * (e.boss ? .48 : .4), 0, 7); c.fill();
      c.fillStyle = "#fff"; c.font = `bold ${size * .45}px sans-serif`; c.fillText(e.hp, x, y + 1);
      if (e.sigils) { c.fillStyle = "#e8c46a"; c.font = `${size * .36}px sans-serif`; c.fillText("符" + e.sigils, x, y - size * .55); }
    }
    // 玩家
    for (const p of G.players) {
      const x = (X(p.tile) + .5) * size, y = (Y(p.tile) + .5) * size;
      c.fillStyle = p.down ? "#555" : COLORS[p.seat];
      c.beginPath(); c.arc(x, y, size * .4, 0, 7); c.fill();
      if (p.seat === M.seat) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); }
      c.fillStyle = "#111"; c.font = `bold ${size * .45}px sans-serif`; c.fillText(p.name.slice(0, 1), x, y + 1);
    }
    if (ui.selected != null) {
      c.strokeStyle = "#e8c46a"; c.lineWidth = 2;
      c.strokeRect(X(ui.selected) * size + 1, Y(ui.selected) * size + 1, size - 2, size - 2);
    }
  }

  function render() {
    if (!token || !state) return renderJoin();
    if (!state.playing) return renderLobby();
    // 保留紀錄捲動位置
    const logTop = $("log")?.scrollTop ?? 0;
    renderGame();
    if ($("log")) $("log").scrollTop = logTop;
  }

  document.addEventListener("keydown", e => { if (e.key === "Escape" && ui.armed) { ui.armed = null; render(); } });
  window.addEventListener("resize", () => { if (state?.playing) drawMap(); });
  connect();
  render();
})();
