import { Router } from "express";
import { protect } from "@/middleware/auth";
import { validateRequest } from "@/middleware/validateRequest";
import * as folderController from "@/controllers/folderController";
import { createFolderSchema, updateFolderSchema, folderIdSchema } from "@/validators/folderValidator";

const router = Router();

/**
 * @swagger
 * /api/folders:
 *   post:
 *     summary: Create a new folder
 *     tags: [Folders]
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
 *                 maxLength: 50
 *                 example: "Work Projects"
 *               parentId:
 *                 type: string
 *                 nullable: true
 *                 example: null
 *     responses:
 *       201:
 *         description: Folder created successfully
 *       409:
 *         description: Folder already exists
 */
router.post("/", protect, validateRequest(createFolderSchema), folderController.createFolder);

/**
 * @swagger
 * /api/folders:
 *   get:
 *     summary: List all user's folders in tree structure
 *     tags: [Folders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Hierarchical folder tree
 */
router.get("/", protect, folderController.listFolders);

/**
 * @swagger
 * /api/folders/{id}:
 *   get:
 *     summary: Get a folder by ID
 *     tags: [Folders]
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
 *         description: Folder details
 *       404:
 *         description: Folder not found
 */
router.get("/:id", protect, validateRequest(folderIdSchema, "params"), folderController.getFolder);

/**
 * @swagger
 * /api/folders/{id}:
 *   put:
 *     summary: Update a folder
 *     tags: [Folders]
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
 *                 maxLength: 50
 *               parentId:
 *                 type: string
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Folder updated successfully
 *       404:
 *         description: Folder not found
 *       409:
 *         description: Folder name already exists
 */
router.put("/:id", protect, validateRequest(folderIdSchema, "params"), validateRequest(updateFolderSchema), folderController.updateFolder);

/**
 * @swagger
 * /api/folders/{id}:
 *   delete:
 *     summary: Delete a folder (moves notes and subfolders to root)
 *     tags: [Folders]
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
 *         description: Folder deleted successfully
 *       404:
 *         description: Folder not found
 */
router.delete("/:id", protect, validateRequest(folderIdSchema, "params"), folderController.deleteFolder);

export default router;
