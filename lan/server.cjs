const { createServer } = require("node:http");
const { randomBytes, randomInt } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { networkInterfaces } = require("node:os");
const { join } = require("node:path");
const { createEngine } = require("./engine.cjs");

const source = readFileSync(join(__dirname, "../output/魔女考驗_Gun.html"), "utf8");
const script = source.match(/<script>([\s\S]*?)<\/script>/)[1];
const client = readFileSync(join(__dirname, "client.js"), "utf8");
const page = source.slice(0, source.indexOf("<script>"))
  .replaceAll("魔女考驗_Gun", "魔女考驗_Gun LAN")
  .replace('<button id="reset">重新開始</button>', '<button id="lan-reset" hidden>重新開房</button>')
  .replace('<div id="app"></div>', `<p id="lan-message" role="status"></p>
<div id="app" aria-busy="true"></div>`) +
  '<script src="/client.js"></script></body></html>';

const indexedActions = new Set(["pickup", "target"]);
const noArgument = new Set([
  "play", "reroll-all", "equipment", "equipment-done", "end", "search", "station",
  "lamp", "rescue", "unseal", "summon", "descend", "movement", "skip-reaction",
  "cancel-supply", "cancel-craft", "skip-pack"
]);
const integerActions = new Set([
  "card", "reroll", "target", "supply", "pickup", "item", "scroll-target",
  "supply-choice", "craft", "cut", "equip", "transfer-equip", "install"
]);
const stringActions = new Set(["inspect-room", "inspect-move", "offer"]);
const index = value => Number.isSafeInteger(value) && value >= 0;
const validAction = (kind, arg) => noArgument.has(kind) ||
  (integerActions.has(kind) && index(arg)) ||
  (stringActions.has(kind) && typeof arg === "string" && arg.length <= 32) ||
  (kind === "unload" && arg && ["hand", "deck", "discard"].includes(arg.pile) && index(arg.index));
const validDraft = (offers, choices) => Array.isArray(choices) && choices.length === 2 &&
  choices[0] !== choices[1] && choices.every(choice => index(choice) && choice < offers.length);

function createLanServer({ code = String(randomInt(100000, 1000000)) } = {}) {
  let engine = createEngine(script), playing = false, revision = 0, draftRound = 0;
  const seats = new Map();
  const streams = new Set();
  const seatList = () => Array.from(seats.values());

  function snapshot(seat) {
    return {
      revision,
      playing,
      host: seat === seatList()[0],
      ...(playing ? { clock: engine.clock(), html: engine.view(seat.index) } : {
        players: seatList().map(player => ({ role: player.role, ready: player.loadout !== null })),
        you: seat.role,
        draftRound,
        offers: seat.offers,
        loadout: seat.loadout
      })
    };
  }

  function streamState(connection) {
    const state = snapshot(connection.seat);
    connection.response.write("data: " + JSON.stringify(state) + "\n\n");
  }

  function changed() {
    revision++;
    for (const connection of streams) {
      if (!connection.response.destroyed) streamState(connection);
    }
  }

  function send(response, status, value) {
    response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    response.end(JSON.stringify(value));
  }

  async function readBody(request) {
    request.setEncoding("utf8");
    let body = "";
    for await (const chunk of request) {
      body += chunk.toString();
      if (Buffer.byteLength(body) > 4096) throw new Error("Request too large");
    }
    const decoded = JSON.parse(body);
    if (!decoded || typeof decoded !== "object") throw new Error("Invalid JSON");
    return decoded;
  }

  const server = createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    try {
      if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/client.js")) {
        const home = url.pathname === "/";
        response.writeHead(200, {
          "Content-Type": home ? "text/html; charset=utf-8" : "text/javascript; charset=utf-8",
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer"
        });
        return response.end(home ? page : client);
      }

      if (request.method === "GET" && url.pathname === "/events") {
        const seat = seats.get(url.searchParams.get("token"));
        if (!seat) return send(response, 401, { error: "座位已失效，請重新加入。" });
        response.writeHead(200, {
          "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store", Connection: "keep-alive"
        });
        const connection = { seat, response };
        streams.add(connection);
        const heartbeat = setInterval(() => response.write(": ping\n\n"), 20000);
        response.on("close", () => { clearInterval(heartbeat); streams.delete(connection); });
        streamState(connection);
        return;
      }

      if (request.method !== "POST" || !["/join", "/action"].includes(url.pathname)) {
        return send(response, 404, { error: "找不到這個位置。" });
      }
      if (request.headers.origin && request.headers.origin !== "http://" + request.headers.host) {
        return send(response, 403, { error: "請從房主提供的遊戲網址連線。" });
      }
      let body;
      try { body = await readBody(request); }
      catch { return send(response, 400, { error: "無法讀取這個操作。" }); }

      if (url.pathname === "/join") {
        if (body.code !== code) return send(response, 403, { error: "房間代碼不正確。" });
        if (playing || seats.size >= 3) return send(response, 409, { error: "房間已滿或遊戲已開始。" });
        if (!engine.roles.includes(body.role) || seatList().some(seat => seat.role === body.role)) {
          return send(response, 409, { error: "這個職業已被選擇，請選另一位。" });
        }
        const token = randomBytes(24).toString("hex");
        const seat = { index: seats.size, role: body.role, offers: engine.dealSupplies(), loadout: null };
        seats.set(token, seat);
        changed();
        return send(response, 200, { token, state: snapshot(seat) });
      }

      const seat = seats.get(body.token);
      if (!seat) return send(response, 401, { error: "座位已失效，請重新加入。" });
      if (body.kind === "status") return send(response, 200, { state: snapshot(seat) });
      if (body.kind === "draft") {
        if (playing || seat.loadout || body.draftRound !== draftRound || !validDraft(seat.offers, body.arg)) {
          return send(response, 409, { error: "請從這次抽到的道具中選擇兩張並確認。", state: snapshot(seat) });
        }
        seat.loadout = body.arg.map(choice => seat.offers[choice].name);
      } else if (body.kind === "start" || body.kind === "reset") {
        if (seat !== seatList()[0]) return send(response, 403, { error: "由第一位加入的玩家開局。" });
        if (body.kind === "start") {
          if (playing || seats.size < 2) return send(response, 409, { error: "至少兩位玩家加入後才能開局。" });
          const players = seatList();
          if (players.some(player => player.loadout === null)) {
            return send(response, 409, { error: "請等所有玩家選好兩張道具再開始。" });
          }
          engine.start(players.map(player => player.role), players.map(player => player.loadout));
          playing = true;
        } else {
          engine = createEngine(script);
          playing = false;
          draftRound++;
          for (const player of seats.values()) {
            player.offers = engine.dealSupplies();
            player.loadout = null;
          }
        }
      } else {
        if (!playing || body.clock !== engine.clock() ||
          (indexedActions.has(body.kind) && body.revision !== revision)) {
          return send(response, 409, { error: "局面已更新，請重新選擇。", state: snapshot(seat) });
        }
        if (!validAction(body.kind, body.arg) || !engine.action(seat.index, body.kind, body.arg)) {
          return send(response, 409, { error: "現在無法執行這個行動。", state: snapshot(seat) });
        }
      }
      changed();
      return send(response, 200, { state: snapshot(seat) });
    } catch (error) {
      console.error(error);
      if (response.headersSent) response.end();
      else send(response, 500, { error: "伺服器結算出錯，請查看房主的終端機。" });
    }
  });

  return { server, code };
}

if (require.main === module) {
  const port = Number(process.env.WITCHQUEST_LAN_PORT ?? 8787);
  const { server, code } = createLanServer();
  server.on("error", error => {
    console.error(error.code === "EADDRINUSE" ? "連接埠已使用，請設定 WITCHQUEST_LAN_PORT 再啟動。" : error.message);
    process.exitCode = 1;
  });
  server.listen(port, "0.0.0.0", () => {
    const actualPort = server.address().port;
    console.log("魔女考驗_Gun LAN");
    console.log("房間代碼 " + code + "。第一位加入的玩家可以開局。");
    console.log("房主網址 http://localhost:" + actualPort);
    for (const address of Object.values(networkInterfaces()).flat()) {
      if (address.family === "IPv4" && !address.internal) {
        console.log("同區網玩家 http://" + address.address + ":" + actualPort);
      }
    }
  });
}

module.exports = { createLanServer };
