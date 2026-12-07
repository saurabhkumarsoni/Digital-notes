import { Router } from "express";
import { protect } from "@/middleware/auth";
import { validateRequest } from "@/middleware/validateRequest";
import * as tagController from "@/controllers/tagController";
import { createTagSchema, updateTagSchema, tagIdSchema } from "@/validators/tagValidator";

const router = Router();

/**
 * @swagger
 * /api/tags:
 *   post:
 *     summary: Create a new tag
 *     tags: [Tags]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 30
 *                 example: "Important"
 *               color:
 *                 type: string
 *                 enum: ["#ef4444", "#f97316", "#f59e0b", "#84cc16", "#10b981", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#6b7280"]
 *                 example: "#ef4444"
 *     responses:
 *       201:
 *         description: Tag created successfully
 *       409:
 *         description: Tag already exists
 */
router.post("/", protect, validateRequest(createTagSchema), tagController.createTag);

/**
 * @swagger
 * /api/tags:
 *   get:
 *     summary: List all user's tags
 *     tags: [Tags]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of tags
 */
router.get("/", protect, tagController.listTags);

/**
 * @swagger
 * /api/tags/{id}:
 *   get:
 *     summary: Get a tag by ID
 *     tags: [Tags]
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
 *         description: Tag details
 *       404:
 *         description: Tag not found
 */
router.get("/:id", protect, validateRequest(tagIdSchema, "params"), tagController.getTag);

/**
 * @swagger
 * /api/tags/{id}:
 *   put:
 *     summary: Update a tag
 *     tags: [Tags]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 30
 *               color:
 *                 type: string
 *                 enum: ["#ef4444", "#f97316", "#f59e0b", "#84cc16", "#10b981", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#6b7280"]
 *     responses:
 *       200:
 *         description: Tag updated successfully
 *       404:
 *         description: Tag not found
 *       409:
 *         description: Tag name already exists
 */
router.put("/:id", protect, validateRequest(tagIdSchema, "params"), validateRequest(updateTagSchema), tagController.updateTag);

/**
 * @swagger
 * /api/tags/{id}:
 *   delete:
 *     summary: Delete a tag
 *     tags: [Tags]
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
 *         description: Tag deleted successfully
 *       404:
 *         description: Tag not found
 */
router.delete("/:id", protect, validateRequest(tagIdSchema, "params"), tagController.deleteTag);

export default router;
