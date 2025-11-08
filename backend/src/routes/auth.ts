import { Router } from "express";
import { db } from "../db";
import { users } from "../db/schema";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();
const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "devsecret";

router.post("/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Dados inválidos" });

  const hashed = await bcrypt.hash(password, 10);

  try {
    await db.insert(users).values({ username, password: hashed });
    res.json({ message: "Usuário criado com sucesso" });
  } catch {
    res.status(400).json({ error: "Usuário já existe" });
  }
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await db.query.users.findFirst({ where: (u, { eq }) => eq(u.username, username) });

  if (!user) return res.status(401).json({ error: "Usuário não encontrado" });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "Senha incorreta" });

  const token = jwt.sign({ id: user.id, username }, JWT_SECRET, { expiresIn: "1d" });
  res.json({ token });
});

export default router;
