import type { Request, Response } from "express";
import {
  createNote as saveNote,
  deleteNote as removeNote,
  getNoteById as findNote,
  listNotes as findNotes,
  updateNote as saveNoteChanges,
  autoSaveNote,
  publishDraft,
} from "@/services/noteService";
import type { NoteListQuery } from "@/validators/noteSchemas";

export async function createNote(req: Request, res: Response): Promise<void> {
  const note = await saveNote(req.user._id, req.body);
  res.status(201).json(note);
}

export async function getNotes(req: Request, res: Response): Promise<void> {
  const query = res.locals.validatedQuery as NoteListQuery;
  const response = await findNotes({
    userId: req.user._id,
    searchTerm: query.searchTerm,
    view: query.view,
    page: query.page,
    limit: query.limit,
    sortBy: query.sortBy,
    sortOrder: query.order === "asc" ? 1 : -1,
    fromDate: query.fromDate,
    toDate: query.toDate,
    tags: query.tags,
    folderId: query.folderId,
  });
  res.json(response);
}

export async function getNoteById(req: Request, res: Response): Promise<void> {
  const note = await findNote(String(req.params.id), req.user._id);
  res.json(note);
}

export async function updateNote(req: Request, res: Response): Promise<void> {
  const note = await saveNoteChanges(String(req.params.id), req.user._id, req.body);
  res.json(note);
}

export async function deleteNote(req: Request, res: Response): Promise<void> {
  await removeNote(String(req.params.id), req.user._id);
  res.json({ message: "Note deleted successfully" });
}

export async function autoSave(req: Request, res: Response): Promise<void> {
  const noteId = req.body.noteId || null;
  const note = await autoSaveNote(req.user._id, noteId, req.body);
  res.json(note);
}

export async function publish(req: Request, res: Response): Promise<void> {
  const note = await publishDraft(String(req.params.id), req.user._id);
  res.json(note);
}
