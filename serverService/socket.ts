import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import jwt, { type JwtPayload } from "jsonwebtoken";

import AppDataSource from "./db/data-source.js";
import { User } from "./db/database/User.js";

interface CustomPayload extends JwtPayload {
  userId: string;
  email: string;
}

let io: Server | null = null;

export const initSocket = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL ?? "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token || typeof token !== "string") {
        return next(new Error("Authentication token is required"));
      }

      const cleanToken = token.replace(/^Bearer\s+/i, "");
      const secret = process.env.JWT_SECRET;

      if (!secret) {
        throw new Error("JWT_SECRET is not defined");
      }

      const payload = jwt.verify(cleanToken, secret) as CustomPayload;

      const userRepository = AppDataSource.getRepository(User);

      const user = await userRepository.findOneBy({
        id: Number(payload.userId),
        deleted: false,
      });

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.data.userId = user.id;

      next();
    } catch {
      next(new Error("Invalid authentication token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;

    socket.join(`user:${userId}`);

    console.log(`User ${userId} connected via Socket.IO`);

    socket.on("disconnect", () => {
      console.log(`User ${userId} disconnected`);
    });
  });

  return io;
};

export const getIO = (): Server | null => {
  return io;
};
