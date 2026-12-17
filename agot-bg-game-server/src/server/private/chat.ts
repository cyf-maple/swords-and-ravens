import WebSocket from "ws";
import GlobalServer from "../GlobalServer";
import PrivateStore, { newId } from "./PrivateStore";

export type ChatChannels = Map<string, Map<WebSocket, () => boolean>>;

export function openChat(
  ws: WebSocket,
  room: string,
  id: string,
  store: PrivateStore,
  games: GlobalServer,
  channels: ChatChannels,
): void {
  // A chat socket belongs to a currently connected game member. A room id
  // alone grants no access to private messages.
  const allowed = (): boolean =>
    games.clientToUser.values.some(
      (user) =>
        user.id === id &&
        !user.entireGame.ingameGameState?.bannedUsers.has(id) &&
        (user.entireGame.publicChatRoomId === room ||
          user.entireGame
            .getPrivateChatRoomsOf(user)
            .some((c) => c.roomId === room)),
    );
  if (!allowed()) return ws.close(1008);
  const peers = channels.get(room) || new Map<WebSocket, () => boolean>();
  channels.set(room, peers);
  peers.set(ws, allowed);
  ws.on("error", console.error);
  ws.once("close", () => {
    peers.delete(ws);
    if (!peers.size) channels.delete(room);
  });
  ws.on("message", (data) => {
    if (!allowed()) return ws.close(1008);
    try {
      const msg = JSON.parse(data.toString());
      const history = store.history(room);
      if (msg.type === "chat_retrieve") {
        const end = msg.first_message_id
          ? history.messages.findIndex((m) => m.id === msg.first_message_id)
          : history.messages.length;
        const count = msg.first_message_id ? 50 : 15;
        ws.send(
          JSON.stringify({
            type: msg.first_message_id
              ? "more_chat_messages_retrieved"
              : "chat_messages_retrieved",
            messages:
              end > 0
                ? history.messages.slice(Math.max(0, end - count), end)
                : [],
            last_viewed_message: history.seen[id] || "",
          }),
        );
      } else if (
        msg.type === "chat_view_message" &&
        history.messages.some((m) => m.id === msg.message_id)
      ) {
        history.seen[id] = msg.message_id;
        store.saveHistory(room, history);
      } else if (
        msg.type === "chat_message" &&
        typeof msg.text === "string" &&
        msg.text.trim() &&
        msg.text.length <= 4000
      ) {
        const message = {
          id: newId(),
          text: msg.text,
          user_id: id,
          created_at: new Date().toISOString(),
        };
        history.messages.push(message);
        history.messages = history.messages.slice(-2000);
        store.saveHistory(room, history);
        const packet = JSON.stringify({ type: "chat_message", ...message });
        peers.forEach((mayRead, peer) => {
          if (!mayRead()) peer.close(1008);
          else if (peer.readyState === WebSocket.OPEN) peer.send(packet);
        });
      }
    } catch (error) {
      console.error("聊天消息处理失败", error);
      ws.close(1008);
    }
  });
}
