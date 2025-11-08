import type { NextFunction, Request, Response } from "express";
import { Router } from "express";
import { db } from "../db";
import { messages, users, groupMembers } from "../db/schema";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { and, eq, or } from "drizzle-orm";

dotenv.config();
const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "devsecret";

type CustomRequest = Request & { user?: any };

const auth = (req: CustomRequest, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: "Sem token" });
  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido" });
  }
};

router.get("/private", auth, async (req: CustomRequest, res: Response) => {
  const userId = req.user.id;
  const peerId = Number(req.query.userId);
  if (!peerId) return res.status(400).json({ error: "userId é obrigatório" });

  const msgs = await db
    .select({
      id: messages.id,
      content: messages.content,
      createdAt: messages.createdAt,
      senderId: messages.senderId,
      receiverId: messages.receiverId,
      senderName: users.username,
    })
    .from(messages)
    .leftJoin(users, eq(messages.senderId, users.id))
    .where(
      or(
        and(eq(messages.senderId, userId), eq(messages.receiverId, peerId)),
        and(eq(messages.senderId, peerId), eq(messages.receiverId, userId))
      )
    )
    .orderBy(messages.createdAt);

  res.json(msgs);
});

router.get("/group", auth, async (req: CustomRequest, res: Response) => {
  const userId = req.user.id;
  const groupId = Number(req.query.groupId);
  if (!groupId) return res.status(400).json({ error: "groupId é obrigatório" });

  // Usuário faz parte do grupo? Se não, erro
  const membership = await db
    .select()
    .from(groupMembers)
    .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)));

  if (!membership.length) return res.status(403).json({ error: "Acesso negado ao grupo" });

  const msgs = await db
    .select({
      id: messages.id,
      content: messages.content,
      createdAt: messages.createdAt,
      senderId: messages.senderId,
      senderName: users.username,
    })
    .from(messages)
    .leftJoin(users, eq(messages.senderId, users.id))
    .where(eq(messages.groupId, groupId))
    .orderBy(messages.createdAt);

  res.json(msgs);
});

router.get("/", auth, async (req: CustomRequest, res) => {
  const userId = req.user.id;
  const { receiverId, groupId } = req.query;

  let whereClause;

  if (groupId) {
    // mensagens do grupo
    whereClause = eq(messages.groupId, Number(groupId));
  } else if (receiverId && !isNaN(Number(receiverId))) {
  whereClause = or(
    and(eq(messages.senderId, userId), eq(messages.receiverId, Number(receiverId))),
    and(eq(messages.senderId, Number(receiverId)), eq(messages.receiverId, userId))
  );
} else {
    // fallback: mensagens do usuário (opcional)
    whereClause = eq(messages.senderId, userId);
  }

  const msgs = await db
    .select({
      id: messages.id,
      senderId: messages.senderId,
      receiverId: messages.receiverId,
      groupId: messages.groupId,
      content: messages.content,
      createdAt: messages.createdAt,
      username: users.username,
    })
    .from(messages)
    .leftJoin(users, eq(messages.senderId, users.id))
    .where(whereClause)
    .orderBy(messages.createdAt);

  res.json(msgs);
});


export default router;
