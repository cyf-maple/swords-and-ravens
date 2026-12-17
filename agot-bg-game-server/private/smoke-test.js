// Run after yarn build-private. No external services, accounts or real saves.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { once } = require("node:events");
const { deflateSync, inflateSync } = require("node:zlib");
const WebSocket = require("ws");
const dir = mkdtempSync(join(tmpdir(), "ravens-test-"));
const port = process.env.TEST_PORT || "18275";
const base = "http://127.0.0.1:" + port;
const sockets = [];
let server;
async function start() {
  server = spawn(
    process.execPath,
    [join(__dirname, "../dist/private/server.cjs")],
    {
      env: { ...process.env, DATA_DIR: dir, HOST: "127.0.0.1", PORT: port },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("启动失败");
    }),
  ]);
  assert.equal(await (await fetch(base + "/health")).text(), "ok");
}
async function stop() {
  sockets.splice(0).forEach((ws) => ws.terminate());
  if (server && server.exitCode == null && !server.signalCode) {
    server.kill();
    await once(server, "exit");
  }
}
async function enter(nickname, path = "/create") {
  const res = await fetch(base + path, {
    method: "POST",
    redirect: "manual",
    headers: { Origin: base },
    body: new URLSearchParams({ nickname, name: "测试对局" }),
  });
  assert.equal(res.status, 303);
  const cookie = res.headers.get("set-cookie").split(";")[0];
  const room = res.headers.get("location");
  const html = await (await fetch(base + room, { headers: { cookie } })).text();
  const auth = JSON.parse(html.match(/id="auth-data"[^>]*>(.*?)<\/script>/s)[1]);
  const bundle = html.match(/src="(\/static\/game\.[\w]+\.js)"/)[1];
  assert.equal((await fetch(base + bundle)).status, 200);
  return { cookie, room, auth };
}
async function connect(user, chat) {
  const ws = new WebSocket(
    base.replace("http:", "ws:") +
      (chat ? "/ws/chat/room/" + chat : "/ws/game"),
    { headers: { Cookie: user.cookie, Origin: base } },
  );
  sockets.push(ws);
  const packets = [];
  ws.on("message", (data) =>
    packets.push(
      JSON.parse(
        chat
          ? data.toString()
          : inflateSync(Buffer.from(data.toString(), "base64")).toString(),
      ),
    ),
  );
  await once(ws, "open");
  const send = (msg) =>
    ws.send(
      chat
        ? JSON.stringify(msg)
        : deflateSync(JSON.stringify(msg)).toString("base64"),
    );
  async function next(type) {
    for (let i = 0; i < 250; i++) {
      const at = packets.findIndex((msg) => msg.type === type);
      if (at >= 0) return packets.splice(at, 1)[0];
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    throw Error(type + " 超时，收到 " + packets.map((m) => m.type));
  }
  if (chat) return { send, next };
  send({ type: "authenticate", authData: user.auth });
  const { game } = await next("authenticate-response");
  return { send, next, game };
}
(async () => {
  await start();
  const one = await enter("甲"),
    two = await enter("乙", one.room);
  assert.notEqual(one.auth.userId, two.auth.userId);
  assert.equal(one.auth.gameId, two.auth.gameId);
  assert.equal(one.room.includes(one.auth.userId), false);
  const [a, b] = await Promise.all([connect(one), connect(two)]);
  assert.equal(a.game.ownerUserId, one.auth.userId);
  assert.equal(a.game.publicChatRoomId, b.game.publicChatRoomId);
  assert(a.game.childGameState.lobbyHouses.some((h) => h.name === "史塔克"));
  const ca = await connect(one, a.game.publicChatRoomId),
    cb = await connect(two, a.game.publicChatRoomId);
  ca.send({ type: "chat_message", text: "你好，北境！" });
  assert.equal((await cb.next("chat_message")).text, "你好，北境！");
  a.send({
    type: "change-game-settings",
    settings: {
      ...a.game.gameSettings,
      setupId: "learn-the-game",
      playerCount: 2,
      pbem: true,
    },
  });
  await b.next("game-settings-changed");
  a.send({ type: "choose-house", house: "stark", password: "" });
  await b.next("house-chosen");
  b.send({ type: "choose-house", house: "lannister", password: "" });
  assert.equal((await b.next("house-chosen")).players.length, 2);
  await stop();
  await start();
  const owner = await connect(one),
    friend = await connect(two);
  assert.equal(owner.game.childGameState.players.length, 2);
  assert.equal(friend.game.gameSettings.setupId, "learn-the-game");
  const restoredChat = await connect(two, friend.game.publicChatRoomId);
  restoredChat.send({
    type: "chat_retrieve",
    count: 15,
    first_message_id: null,
  });
  assert.equal(
    (await restoredChat.next("chat_messages_retrieved")).messages[0].text,
    "你好，北境！",
  );
  owner.send({ type: "launch-game" });
  await friend.next("game-state-change");
  await stop();
  await start();
  const resumed = await connect(two);
  assert.equal(resumed.game.childGameState.type, "ingame");
  assert.equal(resumed.game.childGameState.players.length, 2);
  const resumedOwner = await connect(one);
  resumedOwner.send({
    type: "create-private-chat-room",
    otherUser: two.auth.userId,
  });
  const { roomId } = await resumed.next("new-private-chat-room");
  const dm1 = await connect(one, roomId),
    dm2 = await connect(two, roomId);
  dm2.send({ type: "chat_message", text: "守住临冬城" });
  assert.equal((await dm1.next("chat_message")).text, "守住临冬城");
  console.log("双人房间、公共聊天、私聊、选座、开局及两次重启恢复通过。");
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await stop();
    rmSync(dir, { recursive: true, force: true });
  });
