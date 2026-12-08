import { Server as HTTPServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { env } from "./config/env";
import collaborationService from "./services/collaborationService";

export function initializeSocketIO(httpServer: HTTPServer): SocketIOServer {
  const allowedOrigins = env.CLIENT_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  // Initialize collaboration service
  collaborationService.initialize(io);

  console.log("✅ Socket.IO server initialized");

  return io;
}
