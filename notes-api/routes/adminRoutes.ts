import express from "express";
import { changeUserRole, editAnyNote, getAllNotes, getUsers } from "@/controllers/adminController";
import { protect, requireAdmin } from "@/middleware/auth";
import { validateRequest } from "@/middleware/validateRequest";
import {
  adminIdSchema,
  adminNotesQuerySchema,
  updateAdminNoteSchema,
  updateUserRoleSchema,
} from "@/validators/adminSchemas";

const router = express.Router();

router.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

router.use(protect, requireAdmin);
router.get("/users", getUsers);
router.get("/notes", validateRequest(adminNotesQuerySchema, "query"), getAllNotes);
router.patch(
  "/notes/:id",
  validateRequest(adminIdSchema, "params"),
  validateRequest(updateAdminNoteSchema),
  editAnyNote,
);
router.patch(
  "/users/:id/role",
  validateRequest(adminIdSchema, "params"),
  validateRequest(updateUserRoleSchema),
  changeUserRole,
);

export default router;
