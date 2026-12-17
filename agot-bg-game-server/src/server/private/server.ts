import { createServer, IncomingMessage, ServerResponse } from "http";
import { existsSync, readFileSync, createReadStream } from "fs";
import { extname, join, resolve } from "path";
import WebSocket, { Server } from "ws";
import GlobalServer from "../GlobalServer";
import PrivateStore, { newId, Visitor } from "./PrivateStore";
import { openChat, ChatChannels } from "./chat";

const port = Number(process.env.PORT || "8080");
const assets = join(__dirname, "web");
const store = new PrivateStore(
  resolve(process.env.DATA_DIR || "./private-data"),
);
const gameSockets = new Server({ noServer: true, maxPayload: 256 * 1024 });
const chatSockets = new Server({ noServer: true, maxPayload: 32 * 1024 });
const games = new GlobalServer(gameSockets, store);
const channels: ChatChannels = new Map();
setInterval(() => {
  chatSockets.clients.forEach((socket) => {
    if (socket.readyState === WebSocket.OPEN) socket.ping();
  });
}, 30000).unref();
const lobbyHtml = readFileSync(join(assets, "lobby.html"), "utf8");
const gameHtml = readFileSync(join(assets, "game.html"), "utf8");
const states: Record<string, string> = {
  IN_LOBBY: "等待加入",
  ONGOING: "对局中",
  FINISHED: "已结束",
  CANCELLED: "已取消",
};
const mime: Record<string, string> = {
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".ogg": "audio/ogg",
};

function sameHost(req: IncomingMessage): boolean {
  try {
    const origin = req.headers.origin;
    return !origin || new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function lobby(visitor: Visitor | null, roomId: string, name: string): string {
  const links = (visitor?.rooms || [])
    .map((id) => {
      const room = store.room(id);
      return room
        ? `<a href="/room/${id}"><span>${escapeHtml(room.name)}</span><small>${states[room.state]}</small></a>`
        : "";
    })
    .join("");
  const view: Record<string, string> = {
    title: name ? "加入「" + escapeHtml(name) + "」" : "剑与渡鸦",
    action: name ? "加入房间" : "创建房间",
    path: name ? "/room/" + roomId : "/create",
    player: visitor
      ? `<p>当前昵称　<strong>${escapeHtml(visitor.name)}</strong></p>`
      : '<label>你的昵称<input name="nickname" maxlength="20" required autocomplete="off" placeholder="朋友们怎么称呼你？" autofocus></label>',
    fields: name
      ? ""
      : '<label>房间名<input name="name" maxlength="42" placeholder="七国之争" autocomplete="off"></label>',
    rooms:
      links && !name
        ? "<section><h2>最近的对局</h2>" + links + "</section>"
        : "",
  };
  return lobbyHtml.replace(/@@(\w+)@@/g, (_, key) => view[key]);
}

async function handle(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const url = (req.url || "").split("?")[0];
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  const fail = (status: number, text: string): void => {
    res.statusCode = status;
    res.end(
      `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><p>${text}</p><a href="/">返回大厅</a></html>`,
    );
  };
  if (url === "/health") {
    res.setHeader("X-Ravens-Pid", String(process.pid));
    res.end("ok");
    return;
  }
  const asset = /^\/static\/([a-zA-Z0-9_.-]+)$/.exec(url);
  if (req.method === "GET" && asset && mime[extname(asset[1])]) {
    const file = join(assets, asset[1]);
    if (!existsSync(file)) return fail(404, "资源不存在");
    res.setHeader("Content-Type", mime[extname(file)]);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    createReadStream(file)
      .on("error", () => res.destroy())
      .pipe(res);
    return;
  }
  const id = /^\/room\/([a-f0-9]{32})$/.exec(url)?.[1];
  const room = id ? store.room(id) : null;
  const guest = store.visitor(req);
  if (req.method === "GET" && url === "/") {
    res.end(lobby(guest, "", ""));
    return;
  }
  if (req.method === "GET" && room) {
    if (!guest?.rooms.includes(room.id)) {
      res.end(lobby(guest, room.id, room.name));
      return;
    }
    const auth = {
      userId: guest.id,
      requestUserId: guest.id,
      gameId: room.id,
      authToken: "",
    };
    res.end(gameHtml.replace("@@AUTH@@", JSON.stringify(auth)));
    return;
  }
  if (req.method !== "POST" || (!room && url !== "/create"))
    return fail(404, "房间不存在，请检查邀请链接。");
  if (!sameHost(req)) return fail(403, "请在本站操作。");
  let body = "";
  req.setEncoding("utf8");
  for await (const part of req) {
    body += part;
    if (body.length > 4096) return fail(413, "提交内容过长。");
  }
  const form = new URLSearchParams(body);
  const nickname = guest?.name || (form.get("nickname") || "").trim();
  const name = (form.get("name") || "").trim() || "七国之争";
  if (!nickname || nickname.length > 20 || name.length > 42)
    return fail(400, "请检查昵称和房间名。");
  const roomId = room?.id || newId();
  const secret = store.join(req, nickname, roomId, room ? "" : name);
  if (secret)
    res.setHeader(
      "Set-Cookie",
      `sr_guest=${secret}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax` +
        (req.headers.origin?.startsWith("https://") ? "; Secure" : ""),
    );
  res.writeHead(303, { Location: "/room/" + roomId });
  res.end();
}

const server = createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error("读取或保存房间失败", error);
    res.statusCode = 500;
    res.end("读取或保存房间失败，请检查存档目录和磁盘空间。");
  });
});
server.on("upgrade", (req, socket, head) => {
  socket.on("error", () => {});
  try {
    const visitor = store.visitor(req);
    if (!sameHost(req) || !visitor) {
      socket.destroy();
      return;
    }
    const chatId = /^\/ws\/chat\/room\/([a-f0-9]{32})$/.exec(
      req.url || "",
    )?.[1];
    if (chatId) {
      chatSockets.handleUpgrade(req, socket, head, (ws) =>
        openChat(ws, chatId, visitor.id, store, games, channels),
      );
    } else if (req.url === "/ws/game") {
      gameSockets.handleUpgrade(req, socket, head, (ws) =>
        gameSockets.emit("connection", ws, req),
      );
    } else socket.destroy();
  } catch (error) {
    console.error(error);
    socket.destroy();
  }
});
// Flush timers and any pending turn before a normal service stop.
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    games.loadedGames.values.forEach((game) => games.saveGame(game, false));
    process.exit(0);
  });
}
games.start();
games.runBackgroundTasks();
server.listen(port, process.env.HOST || "0.0.0.0", () =>
  console.log("剑与渡鸦已启动，端口 " + port),
);
