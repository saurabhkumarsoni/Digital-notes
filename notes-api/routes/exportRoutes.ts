import express from "express";
import { createExport, getExportStatus, getUserExports, downloadExport } from "../controllers/exportController";
import { protect } from "../middleware/auth";

const router = express.Router();

// All export routes require authentication
router.use(protect);

// Export operations
router.post("/exports", createExport);
router.get("/exports", getUserExports);
router.get("/exports/:jobId", getExportStatus);
router.get("/exports/:jobId/download", downloadExport);

export default router;
