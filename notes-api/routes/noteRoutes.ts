import express from "express";
import {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  autoSave,
  publish,
} from "@/controllers/noteController";
import { protect } from "@/middleware/auth";
import { validateRequest } from "@/middleware/validateRequest";
import {
  createNoteSchema,
  noteIdParamsSchema,
  noteListQuerySchema,
  updateNoteSchema,
  autoSaveNoteSchema,
} from "@/validators/noteSchemas";

const router = express.Router();

router.use(protect);
router.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

router.post("/", validateRequest(createNoteSchema), createNote);
router.post("/autosave", validateRequest(autoSaveNoteSchema), autoSave);
router.get("/", validateRequest(noteListQuerySchema, "query"), getNotes);
router.get("/search", validateRequest(noteListQuerySchema, "query"), getNotes);
router.get("/:id", validateRequest(noteIdParamsSchema, "params"), getNoteById);
router.put("/:id", validateRequest(noteIdParamsSchema, "params"), validateRequest(updateNoteSchema), updateNote);
router.post("/:id/publish", validateRequest(noteIdParamsSchema, "params"), publish);
router.delete("/:id", validateRequest(noteIdParamsSchema, "params"), deleteNote);

export default router;
