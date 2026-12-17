import { createHash, randomBytes } from "crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "fs";
import { join } from "path";
import type { IncomingMessage } from "http";
import type WebsiteClient from "../website-client/WebsiteClient";
import type {
  StoredGameData,
  StoredUserData,
} from "../website-client/WebsiteClient";

export interface Visitor {
  id: string;
  name: string;
  rooms: string[];
}
interface Room extends StoredGameData {
  state: string;
}
export interface ChatMessage {
  id: string;
  user_id: string;
  text: string;
  created_at: string;
}
interface History {
  messages: ChatMessage[];
  seen: Record<string, string>;
}

export const newId = (): string => randomBytes(16).toString("hex");
const visitorId = (secret: string): string =>
  createHash("sha256").update(secret).digest("hex").slice(0, 32);

// A single game process owns these files. Replace snapshots atomically so a
// restart never sees half a turn, and never treat an unreadable save as new.
export default class PrivateStore implements WebsiteClient {
  constructor(private directory: string) {
    mkdirSync(directory, { recursive: true, mode: 0o700 });
  }

  private read<T>(kind: string, id: string): T | null {
    if (!/^[a-f0-9]{32}$/.test(id)) return null;
    const file = join(this.directory, kind + "-" + id + ".json");
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  }

  private write(kind: string, id: string, value: unknown): void {
    if (!/^[a-f0-9]{32}$/.test(id)) throw new Error("无效的存档编号");
    const file = join(this.directory, kind + "-" + id + ".json");
    writeFileSync(file + ".tmp", JSON.stringify(value), { mode: 0o600 });
    renameSync(file + ".tmp", file);
  }

  visitor(req: IncomingMessage): Visitor | null {
    const match = /(?:^|;\s*)sr_guest=([a-f0-9]{32})(?:;|$)/.exec(
      req.headers.cookie || "",
    );
    return match ? this.read("guest", visitorId(match[1])) : null;
  }

  join(
    req: IncomingMessage,
    name: string,
    roomId: string,
    roomName: string,
  ): string | null {
    const secret = newId();
    const guest = this.visitor(req);
    const visitor = guest || {
      id: visitorId(secret),
      name,
      rooms: [] as string[],
    };
    if (!roomId) throw new Error("缺少房间编号");
    if (roomName) {
      this.write("room", roomId, {
        id: roomId,
        name: roomName,
        ownerId: visitor.id,
        state: "IN_LOBBY",
        serializedGame: null,
        version: null,
      });
    }
    if (!visitor.rooms.includes(roomId)) visitor.rooms.unshift(roomId);
    this.write("guest", visitor.id, visitor);
    return guest ? null : secret;
  }

  acceptsGuest(req: IncomingMessage, userId: string, roomId: string): boolean {
    const visitor = this.visitor(req);
    return !!visitor && visitor.id === userId && visitor.rooms.includes(roomId);
  }

  async getUser(id: string): Promise<StoredUserData | null> {
    const guest = this.read<Visitor>("guest", id);
    if (!guest) return null;
    return {
      id,
      name: guest.name,
      token: "",
      groups: [],
      profileSettings: {
        muted: true,
        houseNamesForChat: false,
        mapScrollbar: true,
        responsiveLayout: false,
      },
    };
  }

  room(id: string): Room | null {
    return this.read("room", id);
  }
  async getGame(id: string): Promise<Room | null> {
    return this.room(id);
  }

  async saveGame(
    id: string,
    serializedGame: Room["serializedGame"],
    _view: unknown,
    _players: unknown,
    state: string,
    version: string,
  ): Promise<void> {
    const room = this.room(id);
    if (!room) throw new Error("找不到房间存档");
    this.write("room", id, { ...room, serializedGame, state, version });
  }

  history(id: string): History {
    return this.read<History>("chat", id) || { messages: [], seen: {} };
  }
  saveHistory(id: string, history: History): void {
    this.write("chat", id, history);
  }
  async clearChatRoom(id: string): Promise<void> {
    this.saveHistory(id, { messages: [], seen: {} });
  }
  async createPublicChatRoom(): Promise<string> {
    return newId();
  }
  async createPrivateChatRoom(): Promise<string> {
    return newId();
  }
  async isGameCancelled(): Promise<boolean> {
    return false;
  }

  // No mail, account statistics or external website in a private game.
  async notifyReadyToStart(): Promise<void> {}
  async notifyYourTurn(): Promise<void> {}
  async notifyBribeForSupport(): Promise<void> {}
  async notifyBattleResults(): Promise<void> {}
  async notifyNewVote(): Promise<void> {}
  async notifyGameEnded(): Promise<void> {}
  async addPbemResponseTime(): Promise<void> {}
}
