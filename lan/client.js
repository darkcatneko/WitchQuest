"use strict";

const app = document.getElementById("app");
const message = document.getElementById("lan-message");
const reset = document.getElementById("lan-reset");
const tokenKey = "witchquest-gun-lan-seat";
const roleNames = ["魔女", "術士", "巫女"];
let token = sessionStorage.getItem(tokenKey);
let state = null;
let events = null;
let busy = false;
const draftSelection = new Set();

const indexed = {
  card: "card", reroll: "reroll", target: "target", supply: "supply", loot: "pickup",
  item: "item", scrollTarget: "scroll-target", supplyChoice: "supply-choice", craft: "craft",
  cut: "cut", equip: "equip", transferEquip: "transfer-equip", install: "install"
};
const strings = { room: "inspect-room", inspectMove: "inspect-move", offer: "offer" };

function showMessage(text, warning = false) {
  message.classList.toggle("amber", warning);
  message.textContent = text;
}

function syncDraftControls() {
  for (const button of app.querySelectorAll("[data-draft-pick]")) {
    const picked = draftSelection.has(Number(button.dataset.draftPick));
    button.setAttribute("aria-pressed", String(picked));
    button.classList.toggle("primary", picked);
    button.disabled = !picked && draftSelection.size === 2;
  }
  const confirm = document.getElementById("lan-draft");
  if (confirm) {
    confirm.disabled = draftSelection.size !== 2;
    document.getElementById("lan-draft-count").textContent = "已選 " + draftSelection.size + " / 2 張";
  }
}

function renderLobby() {
  const joined = state.players.map(({ role, ready }, seat) =>
    "<li>P" + (seat + 1) + " " + role + " · " + (ready ? "已備妥道具" : "選擇道具中") + "</li>"
  ).join("");
  const canStart = state.players.length >= 2 && state.players.every(player => player.ready);
  const draft = state.loadout ? `<p>已帶上 ${state.loadout.join("、")}。</p>` : `
    <div class="choices">${state.offers.map(({ name, timing, cost, description }, i) =>
      `<button type="button" class="choice" data-draft-pick="${i}" aria-pressed="false">
        <small>${timing}${cost === undefined ? "" : " · " + cost + " Cost"}</small>
        <strong>${name}</strong><small>${description}</small></button>`).join("")}</div>
    <div class="row"><button id="lan-draft" class="primary">確認攜帶</button>
      <small id="lan-draft-count" role="status"></small></div>`;
  app.innerHTML = `<section class="panel choose stack"><h2>${state.loadout ? "等待隊友" : "選兩張開局道具"}</h2>
    <p>你選擇了 ${state.you}。</p>${draft}
    <div class="sep"><h3>隊伍 ${state.players.length} / 3 人</h3><ul>${joined}</ul>
    ${state.host ? `<button id="lan-start" class="primary" ${canStart ? "" : "disabled"}>開始遊戲</button>` : ""}
    <small>至少兩人加入，所有人選好道具後即可開局。</small></div></section>`;
  syncDraftControls();
}

function render(next) {
  if (next && state && next.revision < state.revision) return;
  if (next && next.revision === state?.revision) return;
  if (next?.draftRound !== state?.draftRound) draftSelection.clear();
  state = next;
  reset.hidden = !state?.playing || !state.host;
  app.removeAttribute("aria-busy");
  if (state?.playing) {
    const selected = app.querySelector('[data-mystery-detail][aria-pressed="true"]')?.dataset.mysteryDetail;
    const modalWasOpen = !!app.querySelector(".overlay");
    app.innerHTML = state.html;
    if (selected) {
      const tick = Array.from(app.querySelectorAll("[data-mystery-detail]"))
        .find(button => button.dataset.mysteryDetail === selected);
      if (tick) selectMilestone(tick);
    }
    if (!modalWasOpen) app.querySelector(".overlay button:not(:disabled)")?.focus();
    return;
  }
  if (token && state) {
    renderLobby();
    return;
  }
  app.innerHTML = `<section class="panel choose stack"><h2>加入區網遊戲</h2>
    <form id="lan-join" class="stack">
      <label>房間代碼 <input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" required></label>
      <label>職業 <select name="role">${roleNames.map(role => "<option>" + role + "</option>").join("")}</select></label>
      <div><button class="primary" type="submit">加入</button></div>
    </form></section>`;
}

function selectMilestone(button) {
  const detail = document.getElementById("mystery-event-detail");
  const open = button.getAttribute("aria-pressed") === "false";
  for (const tick of app.querySelectorAll("[data-mystery-detail]")) {
    tick.setAttribute("aria-pressed", String(tick === button && open));
  }
  detail.hidden = !open;
  detail.textContent = open ? button.dataset.mysteryDetail : "";
}

function connect() {
  events?.close();
  events = new EventSource("/events?token=" + encodeURIComponent(token));
  events.onmessage = event => render(JSON.parse(event.data));
  events.onopen = () => showMessage("");
  events.onerror = () => showMessage("與房主斷線，正在重新連線。", true);
}

async function request(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (response.status === 401) {
    events?.close();
    sessionStorage.removeItem(tokenKey);
    token = null;
    render(null);
  }
  if (data.state) render(data.state);
  showMessage(data.error ?? "", !response.ok);
  return response.ok ? data : null;
}

async function action(kind, arg) {
  if (!token || busy) return;
  busy = true;
  try {
    await request("/action", {
      token, kind, arg, clock: state?.clock, revision: state?.revision, draftRound: state?.draftRound
    });
  } catch { showMessage("無法連到房主，請稍後再試。", true); }
  finally { busy = false; }
}

app.addEventListener("submit", async event => {
  if (event.target.id !== "lan-join") return;
  event.preventDefault();
  if (busy) return;
  busy = true;
  try {
    const body = Object.fromEntries(new FormData(event.target));
    const data = await request("/join", body);
    if (!data) return;
    token = data.token;
    sessionStorage.setItem(tokenKey, token);
    state = null;
    render(data.state);
    connect();
  } catch { showMessage("無法連到房主，請稍後再試。", true); }
  finally { busy = false; }
});

app.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  if (button.id === "lan-start") return void action("start");
  if (button.id === "lan-draft") return void action("draft", [...draftSelection]);
  if ("draftPick" in button.dataset) {
    const index = Number(button.dataset.draftPick);
    if (draftSelection.has(index)) draftSelection.delete(index);
    else if (draftSelection.size < 2) draftSelection.add(index);
    syncDraftControls();
    return;
  }
  if (!state?.playing) return;
  const data = button.dataset;
  if ("mysteryDetail" in data) return selectMilestone(button);
  if ("unload" in data) return void action("unload", { pile: data.unload, index: Number(data.index) });
  for (const [key, kind] of Object.entries(indexed)) {
    if (key in data) return void action(kind, Number(data[key]));
  }
  for (const [key, kind] of Object.entries(strings)) {
    if (key in data) return void action(kind, data[key]);
  }
  if (button.id) void action(button.id);
});

reset.onclick = () => {
  if (window.confirm("結束這一局，回到同一房間的大廳？")) void action("reset");
};

if (token) {
  request("/action", { token, kind: "status" }).then(data => {
    if (data && token) connect();
  }).catch(() => showMessage("無法連到房主，請確認房主的程式仍在執行。", true));
} else render(null);
