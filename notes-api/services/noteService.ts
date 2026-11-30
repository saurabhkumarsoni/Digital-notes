import type { FilterQuery } from "mongoose";
import mongoose from "mongoose";
import NodeCache from "node-cache";
import Note from "../models/noteModel.js";
import type { INote } from "../models/noteModel.js";
import ServiceError from "./serviceError.js";

const cache = new NodeCache({ stdTTL: 30 });
type EditableNote = Pick<
  INote,
  "name" | "content" | "category" | "priority" | "color" | "reminderAt" | "isPinned" | "isImportant" | "isArchived"
>;
type NewNote = Pick<INote, "name" | "content"> & Partial<EditableNote>;
export type NotesView = "all" | "pinned" | "important" | "archived";

export interface NoteListOptions {
  userId: mongoose.Types.ObjectId;
  searchTerm: string;
  view: NotesView;
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 1 | -1;
  fromDate?: string;
  toDate?: string;
}

export async function createNote(userId: mongoose.Types.ObjectId, body: NewNote) {
  const note = await Note.create({ ...body, userId });
  clearUserNotesCache(userId);
  return note;
}

export async function listNotes(options: NoteListOptions) {
  const cacheKey = `notes:${options.userId}:${JSON.stringify(options)}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const query = buildNotesQuery(options);
  const [notes, total] = await Promise.all([
    Note.find(query)
      .skip((options.page - 1) * options.limit)
      .limit(options.limit)
      .sort({ isPinned: -1, [options.sortBy]: options.sortOrder }),
    Note.countDocuments(query),
  ]);

  const response = {
    notes,
    total,
    page: options.page,
    totalPages: Math.ceil(total / options.limit),
  };
  cache.set(cacheKey, response);
  return response;
}

export async function getNoteById(noteId: string, userId: mongoose.Types.ObjectId) {
  return findNoteForOwner(noteId, userId);
}

export async function updateNote(noteId: string, userId: mongoose.Types.ObjectId, body: Partial<EditableNote>) {
  const note = await findNoteForOwner(noteId, userId);
  note.set(body);
  await note.save();
  clearUserNotesCache(userId);
  return note;
}

export async function deleteNote(noteId: string, userId: mongoose.Types.ObjectId): Promise<void> {
  const note = await findNoteForOwner(noteId, userId);
  await note.deleteOne();
  clearUserNotesCache(userId);
}

async function findNoteForOwner(noteId: string, userId: mongoose.Types.ObjectId) {
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) throw new ServiceError(404, "Note not found", { error: "Note not found" });
  return note;
}

function buildNotesQuery(options: NoteListOptions): FilterQuery<INote> {
  const query: FilterQuery<INote> = { userId: options.userId };

  if (options.searchTerm) {
    const escapedSearch = options.searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const search = new RegExp(escapedSearch, "i");
    query.$or = [{ name: search }, { content: search }];
  }

  if (options.view === "archived") {
    query.isArchived = true;
  } else {
    query.isArchived = { $ne: true };
    if (options.view === "pinned") query.isPinned = true;
    if (options.view === "important") query.isImportant = true;
  }

  if (options.fromDate || options.toDate) {
    query.createdAt = {
      ...(options.fromDate ? { $gte: new Date(options.fromDate) } : {}),
      ...(options.toDate ? { $lte: new Date(options.toDate) } : {}),
    };
  }
  return query;
}

function clearUserNotesCache(userId: mongoose.Types.ObjectId): void {
  const prefix = `notes:${userId}`;
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.del(key);
  }
}
