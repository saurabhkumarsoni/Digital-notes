import express from "express";
import mongoose from "mongoose";
import type { RequestHandler } from "express";

const router = express.Router();

// Basic health check
export const healthCheck: RequestHandler = (_req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
};

// Readiness check (includes dependencies)
export const readinessCheck: RequestHandler = async (_req, res) => {
  const checks = {
    database: "unknown",
    memory: "unknown",
  };

  // Check database connection
  try {
    if (mongoose.connection.readyState === 1) {
      checks.database = "connected";
    } else {
      checks.database = "disconnected";
    }
  } catch (error) {
    checks.database = "error";
  }

  // Check memory usage
  const memUsage = process.memoryUsage();
  const memUsageMB = {
    rss: Math.round(memUsage.rss / 1024 / 1024),
    heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
    heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
  };
  checks.memory = `${memUsageMB.heapUsed}/${memUsageMB.heapTotal} MB`;

  const isReady = checks.database === "connected";

  res.status(isReady ? 200 : 503).json({
    status: isReady ? "ready" : "not ready",
    checks,
    timestamp: new Date().toISOString(),
  });
};

router.get("/health", healthCheck);
router.get("/ready", readinessCheck);

export default router;
