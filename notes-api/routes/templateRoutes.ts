import express from "express";
import {
  createTemplate,
  getTemplates,
  getPopularTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate,
  saveNoteAsTemplate,
  createNoteFromTemplate,
} from "../controllers/templateController";
import { protect } from "../middleware/auth";

const router = express.Router();

// Public routes (no auth required for browsing public templates)
router.get("/templates", getTemplates);
router.get("/templates/popular", getPopularTemplates);
router.get("/templates/:id", getTemplateById);

// Protected routes (require authentication)
router.post("/templates", protect, createTemplate);
router.put("/templates/:id", protect, updateTemplate);
router.delete("/templates/:id", protect, deleteTemplate);

// Note <-> Template operations (require authentication)
router.post("/notes/:id/save-as-template", protect, saveNoteAsTemplate);
router.post("/templates/:id/create-note", protect, createNoteFromTemplate);

export default router;
