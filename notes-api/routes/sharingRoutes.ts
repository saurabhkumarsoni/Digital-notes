import express from "express";
import {
  shareNote,
  getNoteShares,
  getSharedWithMe,
  updateShare,
  revokeShare,
  generatePublicLink,
  removePublicAccess,
  accessPublicNote,
  getNoteActivity,
} from "../controllers/sharingController";
import { protect } from "../middleware/auth";

const router = express.Router();

// Public routes (no authentication required)
router.post("/public/:publicId", accessPublicNote);

// Protected routes (authentication required)
router.use(protect);

// Shared with me
router.get("/notes/shared-with-me", getSharedWithMe);

// Share management
router.post("/notes/:id/share", shareNote);
router.get("/notes/:id/shares", getNoteShares);
router.put("/shares/:id", updateShare);
router.delete("/shares/:id", revokeShare);

// Public links
router.post("/notes/:id/public-link", generatePublicLink);
router.delete("/notes/:id/public-link", removePublicAccess);

// Activity log
router.get("/notes/:id/activity", getNoteActivity);

export default router;
