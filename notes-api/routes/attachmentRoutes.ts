import { Router } from "express";
import { protect } from "@/middleware/auth";
import { validateRequest } from "@/middleware/validateRequest";
import { upload } from "@/config/multer";
import * as attachmentController from "@/controllers/attachmentController";
import { z } from "zod";

const router = Router();

const noteIdSchema = z.object({
  noteId: z.string().length(24, "Invalid note ID"),
});

const attachmentIdSchema = z.object({
  id: z.string().length(24, "Invalid attachment ID"),
});

/**
 * @swagger
 * /api/notes/{noteId}/attachments:
 *   post:
 *     summary: Upload attachments to a note
 *     tags: [Attachments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: noteId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Attachments uploaded successfully
 */
router.post(
  "/:noteId/attachments",
  protect,
  validateRequest(noteIdSchema, "params"),
  upload.array("files", 10),
  attachmentController.uploadAttachments
);

/**
 * @swagger
 * /api/notes/{noteId}/attachments:
 *   get:
 *     summary: List attachments for a note
 *     tags: [Attachments]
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
 *         description: List of attachments
 */
router.get("/:noteId/attachments", protect, validateRequest(noteIdSchema, "params"), attachmentController.listAttachments);

/**
 * @swagger
 * /api/attachments/{id}:
 *   get:
 *     summary: Download an attachment
 *     tags: [Attachments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File download
 */
router.get("/attachments/:id", protect, validateRequest(attachmentIdSchema, "params"), attachmentController.downloadAttachment);

/**
 * @swagger
 * /api/attachments/{id}:
 *   delete:
 *     summary: Delete an attachment
 *     tags: [Attachments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Attachment deleted successfully
 */
router.delete("/attachments/:id", protect, validateRequest(attachmentIdSchema, "params"), attachmentController.deleteAttachment);

export default router;
