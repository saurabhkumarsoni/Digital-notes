import { Router } from "express";
import { protect } from "@/middleware/auth";
import * as versionController from "@/controllers/versionController";
import { z } from "zod";
import { validateRequest } from "@/middleware/validateRequest";

const router = Router();

const noteIdSchema = z.object({
  noteId: z.string().length(24, "Invalid note ID"),
});

const versionNumberSchema = z.object({
  noteId: z.string().length(24, "Invalid note ID"),
  versionNumber: z.string().regex(/^\d+$/, "Invalid version number").transform(Number),
});

/**
 * @swagger
 * /api/notes/{noteId}/versions:
 *   get:
 *     summary: List all versions of a note
 *     tags: [Versions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: noteId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of versions
 */
router.get("/:noteId/versions", protect, validateRequest(noteIdSchema, "params"), versionController.listVersions);

/**
 * @swagger
 * /api/notes/{noteId}/versions/{versionNumber}:
 *   get:
 *     summary: Get a specific version
 *     tags: [Versions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: noteId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: versionNumber
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Version details
 */
router.get(
  "/:noteId/versions/:versionNumber",
  protect,
  validateRequest(versionNumberSchema, "params"),
  versionController.getVersion
);

/**
 * @swagger
 * /api/notes/{noteId}/versions/{versionNumber}/restore:
 *   post:
 *     summary: Restore a note from a specific version
 *     tags: [Versions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: noteId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: versionNumber
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Note restored successfully
 */
router.post(
  "/:noteId/versions/:versionNumber/restore",
  protect,
  validateRequest(versionNumberSchema, "params"),
  versionController.restoreVersion
);

export default router;
