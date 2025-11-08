import { Server } from "socket.io";
import { db } from "../db";
import { messages } from "../db/schema";

export function setupChat(io: Server) {
  io.on("connection", (socket) => {
    console.log("Cliente conectado:", socket.id);

    socket.on("message", async (msg) => {
      if (!msg.senderId || !msg.content) return;

      const newMsg = {
        senderId: msg.senderId,
        receiverId: msg.receiverId || null,
        groupId: msg.groupId || null,
        content: msg.content,
        createdAt: new Date().toISOString(),
      };

      const [inserted] = await db.insert(messages).values(newMsg).returning();

      const normalized = {
        id: inserted.id,
        senderId: inserted.senderId,
        receiverId: inserted.receiverId,
        groupId: inserted.groupId,
        content: inserted.content,
        createdAt: inserted.createdAt,
      };

      io.emit("message", { ...normalized, username: msg.username });
    });

    socket.on("disconnect", () => {
      console.log("Cliente desconectado:", socket.id);
    });
  });
}
