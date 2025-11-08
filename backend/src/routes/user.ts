import { Request, Response, Router } from "express";
import { db } from "../db";
import { users } from "../db/schema";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();
const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "devsecret";

type CustomRequest = Request & { user?: any };

const auth = (req: CustomRequest, res: any, next: any) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: "Sem token" });

  try {
    const token = header.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Token inválido" });

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido" });
  }
};

router.get("/", auth, async (_req: Request, res: Response) => {
  const result = await db
    .select({
      id: users.id,
      username: users.username,
    })
    .from(users);
  res.json(result);
});

export default router;
