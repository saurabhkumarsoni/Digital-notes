import "dotenv/config";
import http from "http";
import app from "@/app";
import connectDB from "@/config/db";
import logger from "@/utils/logger";
import { env } from "@/config/env";
import { initializeSocketIO } from "@/socketServer";

async function startServer(): Promise<void> {
  try {
    // Connect to database
    await connectDB();
    logger.info("Database connected successfully");

    // Create HTTP server
    const httpServer = http.createServer(app);

    // Initialize Socket.IO
    const io = initializeSocketIO(httpServer);

    // Start server
    const server = httpServer.listen(env.PORT, () => {
      logger.info(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
      logger.info(`📚 API Documentation: http://localhost:${env.PORT}/api-docs`);
      logger.info(`💚 Health check: http://localhost:${env.PORT}/health`);
      logger.info(`⚡ WebSocket server ready for real-time collaboration`);
    });

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);
      server.close(() => {
        logger.info("Server closed");
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error("Forced shutdown after timeout");
        process.exit(1);
      }, 10000);
    };

    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  } catch (error) {
    logger.error("Server startup failed", { error });
    process.exit(1);
  }
}

startServer();
