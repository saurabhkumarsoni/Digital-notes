import express from "express";
import {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
} from "../controllers/noteController.js";
import { protect } from "../middleware/auth.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { createNoteSchema, noteIdParamsSchema, noteListQuerySchema, updateNoteSchema } from "../validators/noteSchemas.js";

const router = express.Router();

// Apply JWT auth to all note routes
router.use(protect);
// Notes are private and should not be served from a stale browser cache.
router.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

/**
 * @swagger
 * tags:
 *   name: Notes
 *   description: API for managing notes
 */

/**
 * @swagger
 * /api/notes:
 *   post:
 *     summary: Create a new note
 *     tags: [Notes]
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
 *               - content
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 120
 *               content:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 10000
 *               category:
 *                 type: string
 *                 enum: [Personal, Work, Ideas, Meetings, Other]
 *               priority:
 *                 type: string
 *                 enum: [Low, Medium, High]
 *               color:
 *                 type: string
 *                 enum: ['#fff1a8', '#d3f1df', '#d8e8ff', '#f8d9e8', '#e7dcfb', '#ffe0c2']
 *               reminderAt:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *               isPinned:
 *                 type: boolean
 *               isImportant:
 *                 type: boolean
 *               isArchived:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Note created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /api/notes/search:
 *   get:
 *     summary: Search notes by name or content
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *         description: Search keyword
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: view
 *         schema:
 *           type: string
 *           enum: [all, pinned, important, archived]
 *     responses:
 *       200:
 *         description: List of matching notes
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */


/**
 * @swagger
 * /api/notes:
 *   get:
 *     summary: Get all notes of the authenticated user
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: fromDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: toDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: view
 *         schema:
 *           type: string
 *           enum: [all, pinned, important, archived]
 *     responses:
 *       200:
 *         description: List of user’s notes
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /api/notes/{id}:
 *   get:
 *     summary: Get a note by ID (only if it belongs to the user)
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Note ID
 *     responses:
 *       200:
 *         description: Note data
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Note not found
 *       401:
 *         description: Unauthorized
 */


/**
 * @swagger
 * /api/notes/{id}:
 *   put:
 *     summary: Update a note (only if it belongs to the user)
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Note ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 120
 *               content:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 10000
 *               category:
 *                 type: string
 *                 enum: [Personal, Work, Ideas, Meetings, Other]
 *               priority:
 *                 type: string
 *                 enum: [Low, Medium, High]
 *               color:
 *                 type: string
 *                 enum: ['#fff1a8', '#d3f1df', '#d8e8ff', '#f8d9e8', '#e7dcfb', '#ffe0c2']
 *               reminderAt:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *               isPinned:
 *                 type: boolean
 *               isImportant:
 *                 type: boolean
 *               isArchived:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Note updated
 *       400:
 *         description: Validation error
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Note not found
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/notes/{id}:
 *   delete:
 *     summary: Delete a note (only if it belongs to the user)
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Note ID
 *     responses:
 *       200:
 *         description: Note deleted
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Note not found
 *       401:
 *         description: Unauthorized
 */
router.post("/", validateRequest(createNoteSchema), createNote);
router.get("/search", validateRequest(noteListQuerySchema, "query"), getNotes);
router.get("/", validateRequest(noteListQuerySchema, "query"), getNotes);
router.get("/:id", validateRequest(noteIdParamsSchema, "params"), getNoteById);
router.put("/:id", validateRequest(noteIdParamsSchema, "params"), validateRequest(updateNoteSchema), updateNote);
router.delete("/:id", validateRequest(noteIdParamsSchema, "params"), deleteNote);

export default router;
