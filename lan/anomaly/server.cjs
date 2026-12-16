// WitchQuest Anomaly 0.1｜區網主機
// 執行：node lan/anomaly/server.cjs（Node.js 20 以上）
// 房主的電腦就是主機：所有指令依收到順序在這裡結算，再把各人可見的快照推給瀏覽器。
"use strict";

const { createServer } = require("node:http");
const { randomBytes, randomInt } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { networkInterfaces } = require("node:os");
const { join } = require("node:path");
const { createGame } = require("./engine.cjs");
const D = require("./data.cjs");

const page = readFileSync(join(__dirname, "client.html"), "utf8");
const client = readFileSync(join(__dirname, "client.js"), "utf8");
const MAX_PLAYERS = 4;
const RULE_KEYS = ["passThroughAllies", "rerollUsedSlots", "bossWin", "confirmHand"];
const OFFLINE_RELEASE_MS = 30000;

function createAnomalyServer({ code = String(randomInt(100000, 1000000)), minPlayers = 2, seed = null } = {}) {
  let game = null, revision = 0;
  let rules = Object.fromEntries(RULE_KEYS.map(key => [key, D.DEFAULT_RULES[key]]));
  const seats = new Map(); // token -> seat
  const streams = new Set();
  const seatList = () => Array.from(seats.values()).sort((a, b) => a.index - b.index);
  const online = seat => Array.from(streams).some(c => c.seat === seat);

  function lobbyInfo(seat) {
    return {
      code,
      host: seat === seatList()[0],
      you: seat.index,
      rules,
      minPlayers,
      players: seatList().map(s => ({ index: s.index, name: s.name, cls: s.cls, clsName: D.CLASSES[s.cls].name, online: online(s) })),
      classes: Object.entries(D.CLASSES).map(([id, c]) => ({ id, name: c.name, deck: c.deck.map(card => D.CARDS[card].name) }))
    };
  }
  function snapshot(seat) {
    return { revision, playing: !!game, lobby: lobbyInfo(seat), game: game ? game.view(seat.index) : null };
  }
  function push(connection) {
    connection.response.write("data: " + JSON.stringify(snapshot(connection.seat)) + "\n\n");
  }
  function changed() {
    revision++;
    for (const connection of streams) if (!connection.response.destroyed) push(connection);
  }
  function send(response, status, value) {
    response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    response.end(JSON.stringify(value));
  }
  async function readBody(request) {
    request.setEncoding("utf8");
    let body = "";
    for await (const chunk of request) {
      body += chunk;
      if (Buffer.byteLength(body) > 8192) throw new Error("too large");
    }
    const decoded = JSON.parse(body);
    if (!decoded || typeof decoded !== "object") throw new Error("invalid");
    return decoded;
  }

  const server = createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    try {
      if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/client.js")) {
        const home = url.pathname === "/";
        response.writeHead(200, {
          "Content-Type": home ? "text/html; charset=utf-8" : "text/javascript; charset=utf-8",
          "Cache-Control": "no-store", "Referrer-Policy": "no-referrer"
        });
        return response.end(home ? page : client);
      }
      if (request.method === "GET" && url.pathname === "/favicon.ico") { response.writeHead(204); return response.end(); }
      if (request.method === "GET" && url.pathname === "/events") {
        const seat = seats.get(url.searchParams.get("token"));
        if (!seat) return send(response, 401, { error: "座位已失效，請重新加入。" });
        response.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store", Connection: "keep-alive" });
        const connection = { seat, response };
        streams.add(connection);
        clearTimeout(seat.offlineTimer);
        const heartbeat = setInterval(() => response.write(": ping\n\n"), 20000);
        response.on("close", () => {
          clearInterval(heartbeat);
          streams.delete(connection);
          if (!online(seat)) {
            seat.offlineTimer = setTimeout(() => { if (game && !online(seat)) { game.releaseLocksFor(seat.index); changed(); } }, OFFLINE_RELEASE_MS);
          }
          changed();
        });
        push(connection);
        changed();
        return;
      }
      if (request.method !== "POST" || !["/join", "/cmd", "/lobby"].includes(url.pathname)) return send(response, 404, { error: "找不到這個位置。" });
      if (request.headers.origin && request.headers.origin !== "http://" + request.headers.host) return send(response, 403, { error: "請從房主提供的遊戲網址連線。" });
      let body;
      try { body = await readBody(request); } catch { return send(response, 400, { error: "無法讀取這個操作。" }); }

      if (url.pathname === "/join") {
        if (String(body.code) !== code) return send(response, 403, { error: "房間代碼不正確。" });
        if (game) return send(response, 409, { error: "遊戲已開始。可以用原本的瀏覽器分頁重新連線。" });
        if (seats.size >= MAX_PLAYERS) return send(response, 409, { error: "房間已滿（最多 4 人）。" });
        if (!D.CLASSES[body.cls]) return send(response, 400, { error: "請選擇職業。" });
        const token = randomBytes(24).toString("hex");
        const used = new Set(seatList().map(s => s.index));
        let index = 0; while (used.has(index)) index++;
        const seat = { index, name: String(body.name || D.CLASSES[body.cls].name).trim().slice(0, 12) || D.CLASSES[body.cls].name, cls: body.cls };
        seats.set(token, seat);
        changed();
        return send(response, 200, { token, state: snapshot(seat) });
      }

      const seat = seats.get(body.token);
      if (!seat) return send(response, 401, { error: "座位已失效，請重新加入。" });

      if (url.pathname === "/lobby") {
        const isHost = seat === seatList()[0];
        switch (body.kind) {
          case "status": return send(response, 200, { state: snapshot(seat) });
          case "class":
            if (game) return send(response, 409, { error: "遊戲進行中不能換職業。" });
            if (!D.CLASSES[body.cls]) return send(response, 400, { error: "請選擇職業。" });
            seat.cls = body.cls;
            break;
          case "leave":
            if (game) return send(response, 409, { error: "遊戲進行中不能離座。" });
            seats.delete(body.token);
            changed();
            return send(response, 200, { left: true });
          case "rules":
            if (!isHost || game) return send(response, 403, { error: "由房主在開局前設定。" });
            for (const key of RULE_KEYS) if (key in (body.rules ?? {})) {
              const value = body.rules[key];
              if (key === "bossWin" ? ["instant", "evacuate"].includes(value) : typeof value === "boolean") rules[key] = value;
            }
            break;
          case "start": {
            if (!isHost) return send(response, 403, { error: "由第一位加入的玩家開局。" });
            if (game) return send(response, 409, { error: "遊戲已開始。" });
            const list = seatList();
            if (list.length < minPlayers) return send(response, 409, { error: "至少 " + minPlayers + " 位玩家加入後才能開局。" });
            list.forEach((s, k) => { s.index = k; });
            game = createGame({ seed: seed ?? randomInt(1, 2 ** 31), players: list.map(s => ({ name: s.name, cls: s.cls })), rules });
            console.log("開局：" + list.map(s => s.name + "（" + D.CLASSES[s.cls].name + "）").join("、") + "，種子 " + game.state.seed);
            break;
          }
          case "reset":
            if (!isHost) return send(response, 403, { error: "由房主重新開房。" });
            game = null;
            break;
          case "force-end": {
            if (!isHost || !game) return send(response, 403, { error: "只有房主可以代結束。" });
            const target = seatList().find(s => s.index === body.seat);
            if (!target || online(target)) return send(response, 409, { error: "只能代斷線的玩家結束本輪。" });
            game.forceEnd(target.index);
            break;
          }
          default: return send(response, 400, { error: "未知的操作。" });
        }
        changed();
        return send(response, 200, { state: snapshot(seat) });
      }

      // /cmd：遊戲內指令。引擎會以（局、輪、玩家、指令 ID）去重。
      if (!game) return send(response, 409, { error: "遊戲尚未開始。", state: snapshot(seat) });
      const result = game.command(seat.index, body.cmd);
      if (result.ok && !result.duplicate) changed();
      return send(response, result.ok ? 200 : 409, { ...result, state: snapshot(seat) });
    } catch (error) {
      console.error(error);
      if (response.headersSent) response.end();
      else send(response, 500, { error: "主機結算出錯，請查看房主的終端機。" });
    }
  });
  return { server, code, getGame: () => game };
}

if (require.main === module) {
  const port = Number(process.env.WITCHQUEST_ANOMALY_PORT ?? process.argv[2] ?? 8788);
  const minPlayers = process.env.WITCHQUEST_ALLOW_SOLO === "1" ? 1 : 2;
  const seed = process.env.WITCHQUEST_SEED ? Number(process.env.WITCHQUEST_SEED) : null;
  const { server, code } = createAnomalyServer({ minPlayers, seed });
  server.on("error", error => {
    console.error(error.code === "EADDRINUSE" ? "連接埠 " + port + " 已被使用。可改用：node lan/anomaly/server.cjs 8790" : error.message);
    process.exitCode = 1;
  });
  server.listen(port, "0.0.0.0", () => {
    const actual = server.address().port;
    console.log("");
    console.log("  WitchQuest Anomaly 0.1  區網試玩版");
    console.log("  ─────────────────────────────────");
    console.log("  房間代碼：" + code);
    console.log("  房主網址：http://localhost:" + actual);
    for (const address of Object.values(networkInterfaces()).flat()) {
      if (address && address.family === "IPv4" && !address.internal) console.log("  同區網玩家：http://" + address.address + ":" + actual);
    }
    console.log("  第一位加入的玩家是房主，可以設定規則並開局（2～4 人）。");
    console.log("  關閉這個視窗就會結束這一局。");
    console.log("");
  });
}

module.exports = { createAnomalyServer };
