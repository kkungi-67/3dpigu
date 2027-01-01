// Render-compatible worker.js
// Node.js + Cloudflare D1 REST API + WebSocket

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = process.env.PORT || 3000;
const COOKIE = "kkung_session";
const ROOT = __dirname;

const ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
const DATABASE_ID = process.env.CF_D1_DATABASE_ID;
const API_TOKEN = process.env.CF_API_TOKEN;

function json(res, status, data, headers = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers
  });
  res.end(JSON.stringify(data));
}

function cookie(req) {
  const raw = req.headers.cookie || "";
  const item = raw.split(";").find(x => x.trim().startsWith(COOKIE + "="));
  return item ? decodeURIComponent(item.trim().slice(COOKIE.length + 1)) : "";
}

function setCookie(token, age, req) {
  const secure = (req.headers["x-forwarded-proto"] || "").includes("https");
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? "; Secure" : ""}`;
}

function hash(text) {
  return crypto.createHash("sha256").update(text).digest("base64url");
}

function randomToken() {
  return crypto.randomBytes(32).toString("base64url");
}

function passwordHash(password, salt) {
  return new Promise((resolve, reject) => {
    crypto.pbkdf2(password, salt, 150000, 32, "sha256",
      (err, key) => err ? reject(err) : resolve(key.toString("base64url")));
  });
}

async function readBody(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20000) throw new Error("요청이 너무 커.");
  }
  try { return JSON.parse(raw); } catch { return null; }
}

async function d1(sql, params = []) {
  if (!ACCOUNT_ID || !DATABASE_ID || !API_TOKEN)
    throw new Error("Cloudflare D1 환경 변수가 없어.");

  const url =
    `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ sql, params })
  });

  const data = await response.json();

  if (!response.ok || !data.success)
    throw new Error(data.errors?.[0]?.message || "D1 연결 실패");

  return data.result?.[0]?.results || [];
}

async function first(sql, params = []) {
  const rows = await d1(sql, params);
  return rows[0] || null;
}

async function currentUser(req) {
  const token = cookie(req);
  if (!token) return null;

  return first(
    `SELECT u.id,u.username,u.nickname
     FROM sessions s JOIN users u ON u.id=s.user_id
     WHERE s.token_hash=? AND s.expires_at>? LIMIT 1`,
    [hash(token), Date.now()]
  );
}

async function api(req, res, url) {
  try {
    if (!ACCOUNT_ID || !DATABASE_ID || !API_TOKEN)
      return json(res, 503, { error: "D1 환경 변수를 확인해 줘." });

    if (url.pathname === "/api/config" && req.method === "GET") {
      await first("SELECT 1 FROM users LIMIT 1");
      return json(res, 200, { authEnabled: true, ready: true });
    }

    if (url.pathname === "/api/me" && req.method === "GET")
      return json(res, 200, { user: await currentUser(req) });

    if (url.pathname === "/api/nickname") {
      if (req.method !== "POST")
        return json(res, 405, { error: "POST 요청만 가능해." });

      const user = await currentUser(req);
      if (!user)
        return json(res, 401, { error: "로그인이 필요해." });

      const data = await readBody(req);
      if (!data || typeof data.nickname !== "string")
        return json(res, 400, { error: "새 닉네임을 입력해 줘." });

      const nickname = data.nickname.trim();

      if (nickname.length < 2 || nickname.length > 10)
        return json(res, 400, { error: "닉네임은 2~10자로 정해 줘." });

      await d1("UPDATE users SET nickname=? WHERE id=?", [nickname, user.id]);

      return json(res, 200, {
        ok: true,
        user: { id: user.id, username: user.username, nickname }
      });
    }

    if (url.pathname.startsWith("/api/shop/")) {
      const user = await currentUser(req);
      if (!user) return json(res, 401, { error: "로그인이 필요해." });
      await d1(`CREATE TABLE IF NOT EXISTS shop_state (user_id INTEGER PRIMARY KEY, coins INTEGER NOT NULL DEFAULT 0, last_daily TEXT, selected_trail TEXT NOT NULL DEFAULT 'strawberry')`);
      try { await d1("ALTER TABLE shop_state ADD COLUMN owned_trails TEXT NOT NULL DEFAULT '[]'"); } catch (e) { if (!/duplicate column/i.test(String(e.message))) throw e; }
      await d1("UPDATE shop_state SET owned_trails='[\"rollsroyce\"]' WHERE selected_trail='rollsroyce' AND owned_trails='[]'");
      await d1("UPDATE shop_state SET owned_trails='[\"bugatti\"]' WHERE selected_trail='bugatti' AND owned_trails='[]'");
      const developer = user.username === "kkungi";
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
      await d1("INSERT OR IGNORE INTO shop_state (user_id,coins,selected_trail) VALUES (?,0,'strawberry')", [user.id]);
      if (url.pathname === "/api/shop/state" && req.method === "GET") { const row=await first("SELECT coins,last_daily,selected_trail,owned_trails FROM shop_state WHERE user_id=?",[user.id]); return json(res,200,{developer,coins:row.coins,claimedToday:row.last_daily===today,selectedTrail:row.selected_trail,ownedTrails:JSON.parse(row.owned_trails||'[]')}); }
      if (url.pathname === "/api/shop/claim" && req.method === "POST") { if(developer)return json(res,200,{developer:true,coins:0,claimedToday:true,selectedTrail:"l",awarded:false}); const rows=await d1("UPDATE shop_state SET coins=coins+100,last_daily=? WHERE user_id=? AND (last_daily IS NULL OR last_daily<>?) RETURNING coins,last_daily,selected_trail",[today,user.id,today]); const row=rows[0]||await first("SELECT coins,last_daily,selected_trail,owned_trails FROM shop_state WHERE user_id=?",[user.id]); return json(res,200,{developer:false,coins:row.coins,claimedToday:row.last_daily===today,selectedTrail:row.selected_trail,awarded:rows.length>0}); }
      if (url.pathname === "/api/shop/select" && req.method === "POST") { const data=await readBody(req);const trail=data&&data.trail;if(!["none","strawberry","l","rollsroyce","bugatti"].includes(trail))return json(res,400,{error:"트레일 선택이 올바르지 않아."});if(trail==="l"&&!developer)return json(res,403,{error:"L을 가져가 트레일은 개발자 전용이야."});if((trail==="rollsroyce"||trail==="bugatti")&&!developer){const row=await first("SELECT coins,last_daily,owned_trails FROM shop_state WHERE user_id=?",[user.id]);let owned=[];try{owned=JSON.parse(row.owned_trails||"[]")}catch{}if(!owned.includes(trail)){const price=trail==="bugatti"?10000:4500;if(row.coins<price)return json(res,400,{error:trail==="bugatti"?"부가티 트레일은 10000 피구가 필요해!":"롤스로이스 트레일은 4500 피구가 필요해!"});owned.push(trail);await d1("UPDATE shop_state SET coins=coins-?,owned_trails=?,selected_trail=? WHERE user_id=?",[price,JSON.stringify(owned),trail,user.id]);}else{await d1("UPDATE shop_state SET selected_trail=? WHERE user_id=?",[trail,user.id]);}const updated=await first("SELECT coins,last_daily,selected_trail,owned_trails FROM shop_state WHERE user_id=?",[user.id]);return json(res,200,{developer,coins:updated.coins,claimedToday:updated.last_daily===today,selectedTrail:updated.selected_trail,ownedTrails:JSON.parse(updated.owned_trails||"[]")});}await d1("UPDATE shop_state SET selected_trail=? WHERE user_id=?",[trail,user.id]);const row=await first("SELECT coins,last_daily FROM shop_state WHERE user_id=?",[user.id]);return json(res,200,{developer,coins:row.coins,claimedToday:row.last_daily===today,selectedTrail:trail}); }
      return json(res,405,{error:"지원하지 않는 상점 요청이야."});
    }

    if (url.pathname === "/api/logout" && req.method === "POST") {
      const token = cookie(req);
      if (token)
        await d1("DELETE FROM sessions WHERE token_hash=?", [hash(token)]);

      return json(res, 200, { ok: true }, {
        "Set-Cookie": setCookie("", 0, req)
      });
    }

    if (url.pathname === "/api/register" || url.pathname === "/api/login") {
      if (req.method !== "POST")
        return json(res, 405, { error: "POST 요청만 가능해." });

      const data = await readBody(req);

      if (!data || typeof data.username !== "string" ||
          typeof data.password !== "string")
        return json(res, 400, { error: "아이디와 비밀번호를 입력해 줘." });

      const username = data.username.trim().toLowerCase();
      const password = data.password;

      if (!/^[a-z0-9_]{3,16}$/.test(username))
        return json(res, 400, {
          error: "아이디는 영문 소문자·숫자·_로 3~16자야."
        });

      if (password.length < 10 || password.length > 64)
        return json(res, 400, {
          error: "비밀번호는 10~64자로 만들어 줘."
        });

      let user;

      if (url.pathname === "/api/register") {
        const nickname = typeof data.nickname === "string"
          ? data.nickname.trim() : "";

        if (nickname.length < 2 || nickname.length > 10)
          return json(res, 400, {
            error: "닉네임은 2~10자로 정해 줘."
          });

        const salt = randomToken();
        const password_hash = await passwordHash(password, salt);

        try {
          // users.id는 INTEGER PRIMARY KEY이므로 D1이 자동으로 생성하게 둔다.
          // created_at도 테이블의 DEFAULT CURRENT_TIMESTAMP를 사용한다.
          await d1(
            `INSERT INTO users
            (username,nickname,password_salt,password_hash)
            VALUES (?,?,?,?)`,
            [username, nickname, salt, password_hash]
          );
        } catch (err) {
          const message = String(err?.message || err);
          console.error("회원가입 INSERT 오류:", message);

          if (/UNIQUE constraint failed:\\s*users\\.username/i.test(message) ||
              /users\\.username.*already exists/i.test(message)) {
            return json(res, 409, { error: "이미 사용 중인 아이디야." });
          }

          return json(res, 500, {
            error: "회원가입 데이터베이스 오류. Render 로그를 확인해 줘."
          });
        }

        // 자동 생성된 정수 ID를 다시 읽어 세션의 user_id에 사용한다.
        user = await first(
          "SELECT id,username,nickname FROM users WHERE username=? LIMIT 1",
          [username]
        );

        if (!user)
          throw new Error("회원가입은 됐지만 생성된 계정을 다시 찾지 못했어.");

      } else {
        const row = await first(
          "SELECT * FROM users WHERE username=? LIMIT 1",
          [username]
        );

        if (!row ||
            await passwordHash(password, row.password_salt) !== row.password_hash) {
          return json(res, 401, { error: "아이디나 비밀번호를 확인해 줘." });
        }

        user = {
          id: row.id,
          username: row.username,
          nickname: row.nickname
        };
      }

      const token = randomToken();

      await d1(
        `INSERT INTO sessions
        (token_hash,user_id,expires_at,created_at)
        VALUES (?,?,?,?)`,
        [hash(token), user.id, Date.now() + 30 * 86400000, Date.now()]
      );

      return json(res, 200, { user }, {
        "Set-Cookie": setCookie(token, 30 * 86400, req)
      });
    }

    return json(res, 404, { error: "요청을 찾을 수 없어." });

  } catch (err) {
    console.error(err);
    return json(res, 500, { error: err.message });
  }
}

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp3": "audio/mpeg",
  ".svg": "image/svg+xml"
};

function staticFile(req, res, url) {
  let name;

  try {
    name = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400);
    return res.end("Bad request");
  }

  if (name === "/") name = "/index.html";

  const file = path.resolve(ROOT, "." + name);

  if (!file.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      return res.end("Not found");
    }

    res.writeHead(200, {
      "Content-Type": mime[path.extname(file)] ||
        "application/octet-stream"
    });

    if (path.extname(file).toLowerCase() === ".html") {
      fs.readFile(file, "utf8", (readErr, html) => {
        if (readErr) {
          res.writeHead(500);
          return res.end("Could not read page");
        }

        const nicknameUi = `
<script>
(() => {
  function addNicknameButton() {
    const box = document.getElementById("welcomeBox");
    const logout = document.getElementById("logout");
    if (!box || !logout || document.getElementById("changeNickname")) return;

    const button = document.createElement("button");
    button.id = "changeNickname";
    button.type = "button";
    button.className = "s";
    button.textContent = "✏️ 닉네임 바꾸기";
    button.style.cssText = "width:100%;margin-bottom:10px";
    button.addEventListener("click", async () => {
      const next = window.prompt("새 닉네임을 입력해 줘 (2~10자):");
      if (next === null) return;
      const nickname = next.trim();
      if (nickname.length < 2 || nickname.length > 10) {
        alert("닉네임은 2~10자로 입력해 줘.");
        return;
      }
      button.disabled = true;
      try {
        const response = await fetch("/api/nickname", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nickname })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "닉네임 변경에 실패했어.");
        alert("닉네임이 변경됐어!");
        location.reload();
      } catch (error) {
        alert(error.message || "닉네임 변경에 실패했어.");
        button.disabled = false;
      }
    });
    logout.insertAdjacentElement("beforebegin", button);
  }

  const observer = new MutationObserver(addNicknameButton);
  function start() {
    const box = document.getElementById("welcomeBox");
    if (box) observer.observe(box, { attributes: true, childList: true, subtree: true });
    addNicknameButton();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
  setInterval(addNicknameButton, 500);
})();
</script>`;
        html = html.replace('    room.onPeers(ch=>{lobbyPeers=ch.peers;', '    window.__kkungChatSetRoom("lobby",nick);\n    room.onPeers(ch=>{lobbyPeers=ch.peers;');
        html = html.replace('  try{nr=await room.join(id)}catch(e)', '  try{nr=await room.join(id);window.__kkungChatSetRoom(id,nick)}catch(e)');
        html = html.replace('function toLobby(){', 'function toLobby(){window.__kkungChatSetRoom("lobby",nick);');
        html = html.replace("</body>", nicknameUi + "\n<script src=\"/avatar.js\"></script>\n<script src=\"/chat.js\"></script>\n<script src=\"/emotes.js\"></script>\n<script src=\"/sfx.js\"></script>\n<script src=\"/shop.js\"></script>\n<script src=\"/trail.js\"></script>\n</body>");
        res.end(html);
      });
      return;
    }

    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (url.pathname.startsWith("/api/"))
    return api(req, res, url);

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405);
    return res.end();
  }

  staticFile(req, res, url);
});

// Render WebSocket relay
const wss = new WebSocketServer({ noServer: true });
const peers = new Map();
const rooms = new Map();

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN)
    ws.send(JSON.stringify(data));
}

function broadcast(room, data) {
  for (const id of room.keys()) {
    const peer = peers.get(id);
    if (peer) send(peer.ws, data);
  }
}

function leave(id, name) {
  const room = rooms.get(name);
  if (!room) return;

  room.delete(id);
  peers.get(id)?.rooms.delete(name);

  broadcast(room, { t: "left", room: name, peer: id });

  if (!room.size) rooms.delete(name);
}

wss.on("connection", ws => {
  const id = crypto.randomUUID().replace(/-/g, "");
  const peer = { ws, rooms: new Set(), lastChatAt: 0 };

  peers.set(id, peer);
  send(ws, { t: "hello", id });

  ws.on("message", raw => {
    if (raw.length > 65536) return;

    let msg;
    try { msg = JSON.parse(raw.toString()); }
    catch { return; }

    if (msg.t === "ping") {
      send(ws, { t: "pong" });
      return;
    }

    if (msg.t === "join" &&
        typeof msg.room === "string" &&
        msg.room.length <= 80) {

      let room = rooms.get(msg.room);

      if (!room) rooms.set(msg.room, room = new Map());

      room.set(id, room.get(id) || {});
      peer.rooms.add(msg.room);

      send(ws, {
        t: "snap",
        room: msg.room,
        peers: Object.fromEntries(room)
      });
      return;
    }

    if (msg.t === "pres" &&
        typeof msg.room === "string" &&
        peer.rooms.has(msg.room)) {

      const room = rooms.get(msg.room);
      if (!room) return;

      const old = room.get(id) || {};
      const patch = msg.patch || {};

      for (const [key, value] of Object.entries(patch)) {
        if (value === null) delete old[key];
        else old[key] = value;
      }

      room.set(id, old);

      broadcast(room, {
        t: "p",
        room: msg.room,
        peer: id,
        patch
      });
      if (Object.prototype.hasOwnProperty.call(patch, "thr")) {
        broadcast(room, { t: "sfx", room: msg.room, kind: "throw", event: patch.thr });
      }
    }

    if (msg.t === "chat" &&
        typeof msg.room === "string" &&
        peer.rooms.has(msg.room)) {
      const text = typeof msg.text === "string"
        ? msg.text.replace(/[\\u0000-\\u001f\\u007f]/g, "").trim().slice(0, 120)
        : "";
      const name = typeof msg.name === "string"
        ? msg.name.replace(/[<>\\u0000-\\u001f]/g, "").trim().slice(0, 10)
        : "플레이어";
      const now = Date.now();
      if (!text || now - peer.lastChatAt < 700) return;
      peer.lastChatAt = now;
      const room = rooms.get(msg.room);
      if (!room) return;
      for (const memberId of room.keys()) {
        const member = peers.get(memberId);
        if (member) send(member.ws, {
          t: "chat", room: msg.room, name: name || "플레이어",
          text, at: now, own: memberId === id
        });
      }
      return;
    }

    if (msg.t === "leave" && typeof msg.room === "string")
      leave(id, msg.room);
  });

  ws.on("close", () => {
    for (const name of [...peer.rooms]) leave(id, name);
    peers.delete(id);
  });
});

server.on("upgrade", (req, socket, head) => {
  wss.handleUpgrade(req, socket, head, ws => {
    wss.emit("connection", ws, req);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("꿍의 피구 Render 서버 실행:", PORT);
});
