import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import bodyParser from "body-parser";
import authRoutes from "./routes/auth";
import msgRoutes from "./routes/messages";
import userRoutes from "./routes/user";
import { setupChat } from "./socket/chat";

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(bodyParser.json());
app.use("/auth", authRoutes);
app.use("/messages", msgRoutes);
app.use("/users", userRoutes)

setupChat(io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`🚀 Servidor rodando em http://localhost:${PORT}`));
