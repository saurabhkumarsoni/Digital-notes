import helmet from "helmet";
import rateLimit from "express-rate-limit";
import hpp from "hpp";
import type { Express, RequestHandler } from "express";
import { env } from "@/config/env";
import logger from "@/utils/logger";

// Manual NoSQL injection sanitizer (compatible with Express 5.x)
const sanitizeNoSQL: RequestHandler = (req, _res, next) => {
  const sanitize = (obj: unknown): unknown => {
    if (obj && typeof obj === "object") {
      if (Array.isArray(obj)) {
        return obj.map(sanitize);
      }
      const sanitized: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(obj)) {
        // Remove keys starting with $ or containing .
        if (key.startsWith("$") || key.includes(".")) {
          logger.warn(`Sanitized NoSQL injection attempt: ${key} from ${req.ip}`);
          continue;
        }
        sanitized[key] = sanitize(value);
      }
      return sanitized;
    }
    return obj;
  };

  // Only sanitize body (Express 5 makes query/params read-only)
  // Query params are already strings from URL parsing, so less risk
  // Body is user-controlled JSON and needs sanitization
  if (req.body && typeof req.body === "object") {
    req.body = sanitize(req.body);
  }

  next();
};

export function setupSecurityMiddleware(app: Express): void {
  // Helmet - Set security HTTP headers (configured for API with CORS)
  app.use(
    helmet({
      contentSecurityPolicy: false, // Not needed for JSON API
      crossOriginEmbedderPolicy: false, // Allow cross-origin requests
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
      crossOriginResourcePolicy: { policy: "cross-origin" }, // Allow CORS
    })
  );

  // Rate limiting
  const limiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    handler: (_req, res) => {
      res.status(429).json({
        message: "Too many requests. Please wait a moment and try again.",
        status: 429,
        code: "RATE_LIMITED",
        ...(res.locals.requestId ? { requestId: res.locals.requestId } : {}),
      });
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Stricter rate limit for auth endpoints
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 requests per window
    handler: (_req, res) => {
      res.status(429).json({
        message: "Too many sign-in attempts. Please wait before trying again.",
        status: 429,
        code: "RATE_LIMITED",
        ...(res.locals.requestId ? { requestId: res.locals.requestId } : {}),
      });
    },
    skipSuccessfulRequests: true,
  });

  app.use("/api/", limiter);
  app.use("/api/users/login", authLimiter);
  app.use("/api/users/register", authLimiter);

  // Manual NoSQL injection sanitization (Express 5.x compatible)
  app.use(sanitizeNoSQL);

  // Prevent HTTP Parameter Pollution
  app.use(hpp());
}
