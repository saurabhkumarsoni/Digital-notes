import express from "express";
import {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
} from "@/controllers/noteController";
import { protect } from "@/middleware/auth";
import { validateRequest } from "@/middleware/validateRequest";
import {
  createNoteSchema,
  noteIdParamsSchema,
  noteListQuerySchema,
  updateNoteSchema,
} from "@/validators/noteSchemas";

const router = express.Router();

router.use(protect);
router.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

router.post("/", validateRequest(createNoteSchema), createNote);
router.get("/", validateRequest(noteListQuerySchema, "query"), getNotes);
router.get("/search", validateRequest(noteListQuerySchema, "query"), getNotes);
router.get("/:id", validateRequest(noteIdParamsSchema, "params"), getNoteById);
router.put("/:id", validateRequest(noteIdParamsSchema, "params"), validateRequest(updateNoteSchema), updateNote);
router.delete("/:id", validateRequest(noteIdParamsSchema, "params"), deleteNote);

export default router;
