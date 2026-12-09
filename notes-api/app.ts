import "dotenv/config";
import cors from "cors";
import express from "express";
import compression from "compression";
import { join } from "node:path";
import { env } from "@/config/env";
import { swaggerDocs } from "@/config/swagger";
import { setupSecurityMiddleware } from "@/middleware/security";
import { requestLogger } from "@/middleware/requestLogger";
import requestId from "@/middleware/requestId";
import { errorHandler } from "@/middleware/errorHandler";
import notFound from "@/middleware/notFound";
import authRoutes from "@/routes/authRoutes";
import adminRoutes from "@/routes/adminRoutes";
import noteRoutes from "@/routes/noteRoutes";
import tagRoutes from "@/routes/tagRoutes";
import folderRoutes from "@/routes/folderRoutes";
import versionRoutes from "@/routes/versionRoutes";
import attachmentRoutes from "@/routes/attachmentRoutes";
import sharingRoutes from "@/routes/sharingRoutes";
import encryptionRoutes from "@/routes/encryptionRoutes";
import templateRoutes from "@/routes/templateRoutes";
import exportRoutes from "@/routes/exportRoutes";
import searchRoutes from "@/routes/searchRoutes";
import healthRoutes from "@/routes/healthRoutes";
import logger from "@/utils/logger";

const app = express();

// Trust proxy - Required for rate limiting behind Render/nginx
app.set('trust proxy', 1);

// Assign an identifier before any middleware can reject the request.
app.use(requestId);

// Parse allowed origins
const allowedOrigins = env.CLIENT_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// CORS configuration (MUST be before Helmet to handle preflight OPTIONS)
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      const error = Object.assign(new Error("Origin not allowed"), { status: 403, code: "CORS_ORIGIN_DENIED" });
      callback(error);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["Authorization"],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  })
);

// Security middleware (helmet, rate limiting, sanitization)
setupSecurityMiddleware(app);

// Compression middleware
app.use(compression());

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request logging
if (env.NODE_ENV !== "test") {
  app.use(requestLogger);
}

// Health checks (no auth required)
app.use("/", healthRoutes);

// API documentation
app.use("/api-docs", swaggerDocs.serve, swaggerDocs.setup);

// Static files
app.use("/uploads/profiles", express.static(join(process.cwd(), "uploads", "profiles")));

// API routes
app.use("/api/users", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/notes", versionRoutes); // Version routes under /api/notes/:noteId/versions
app.use("/api/notes", attachmentRoutes); // Attachment routes under /api/notes/:noteId/attachments
app.use("/api", attachmentRoutes); // Global attachment routes /api/attachments/:id
app.use("/api/tags", tagRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api", sharingRoutes); // Sharing routes
app.use("/api", encryptionRoutes); // Encryption routes
app.use("/api", templateRoutes); // Template routes
app.use("/api", exportRoutes); // Export routes
app.use("/api", searchRoutes); // Search routes

// Error handling
app.use(notFound);
app.use(errorHandler);

// Log unhandled promise rejections
process.on("unhandledRejection", (reason: unknown) => {
  logger.error("Unhandled Promise Rejection", { reason });
});

export default app;
