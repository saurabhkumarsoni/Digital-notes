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
import {
  createNoteSchema,
  noteIdParamsSchema,
  noteListQuerySchema,
  updateNoteSchema,
} from "../validators/noteSchemas.js";

const router = express.Router();

router.use(protect);
router.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

/**
 * @swagger
 * /api/notes:
 *   post:
 *     summary: Create a note
 *     tags: [Notes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateNoteRequest'
 *     responses:
 *       201:
 *         description: Note created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Note'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post("/", validateRequest(createNoteSchema), createNote);

/**
 * @swagger
 * /api/notes:
 *   get:
 *     summary: List and filter the signed-in user's notes
 *     tags: [Notes]
 *     parameters:
 *       - $ref: '#/components/parameters/Search'
 *       - $ref: '#/components/parameters/FromDate'
 *       - $ref: '#/components/parameters/ToDate'
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/Limit'
 *       - $ref: '#/components/parameters/SortBy'
 *       - $ref: '#/components/parameters/Order'
 *       - $ref: '#/components/parameters/View'
 *     responses:
 *       200:
 *         description: Page of notes
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotesPage'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get("/", validateRequest(noteListQuerySchema, "query"), getNotes);

/**
 * @swagger
 * /api/notes/search:
 *   get:
 *     summary: Search notes by title or content
 *     tags: [Notes]
 *     parameters:
 *       - $ref: '#/components/parameters/Query'
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/Limit'
 *       - $ref: '#/components/parameters/SortBy'
 *       - $ref: '#/components/parameters/Order'
 *       - $ref: '#/components/parameters/View'
 *       - $ref: '#/components/parameters/FromDate'
 *       - $ref: '#/components/parameters/ToDate'
 *     responses:
 *       200:
 *         description: Page of matching notes
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotesPage'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get("/search", validateRequest(noteListQuerySchema, "query"), getNotes);

/**
 * @swagger
 * /api/notes/{id}:
 *   get:
 *     summary: Get one of the signed-in user's notes
 *     tags: [Notes]
 *     parameters:
 *       - $ref: '#/components/parameters/NoteId'
 *     responses:
 *       200:
 *         description: Note details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Note'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get("/:id", validateRequest(noteIdParamsSchema, "params"), getNoteById);

/**
 * @swagger
 * /api/notes/{id}:
 *   put:
 *     summary: Update one of the signed-in user's notes
 *     tags: [Notes]
 *     parameters:
 *       - $ref: '#/components/parameters/NoteId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateNoteRequest'
 *     responses:
 *       200:
 *         description: Note updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Note'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.put("/:id", validateRequest(noteIdParamsSchema, "params"), validateRequest(updateNoteSchema), updateNote);

/**
 * @swagger
 * /api/notes/{id}:
 *   delete:
 *     summary: Delete one of the signed-in user's notes
 *     tags: [Notes]
 *     parameters:
 *       - $ref: '#/components/parameters/NoteId'
 *     responses:
 *       200:
 *         description: Note deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.delete("/:id", validateRequest(noteIdParamsSchema, "params"), deleteNote);

export default router;
