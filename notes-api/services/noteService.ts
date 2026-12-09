import type { FilterQuery } from "mongoose";
import mongoose from "mongoose";
import Note from "@/models/noteModel";
import type { INote } from "@/models/noteModel";
import ServiceError from "@/services/serviceError";
import { processContent } from "@/utils/contentSanitizer";
import { createVersion } from "@/services/versionService";
import { deleteNoteAttachments } from "@/services/attachmentService";

type EditableNote = Pick<
  INote,
  "name" | "content" | "contentType" | "category" | "priority" | "color" | "reminderAt" | "isPinned" | "isImportant" | "isArchived" | "isDraft" | "folderId"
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
  tags?: string[];
  folderId?: string | null;
}

export async function createNote(userId: mongoose.Types.ObjectId, body: NewNote) {
  const contentType = body.contentType || "plain";
  const processedContent = processContent(body.content, contentType);

  // Convert folderId to ObjectId if it's a string
  const noteData: any = {
    ...body,
    content: processedContent,
    contentType,
    userId,
    isDraft: false  // New notes created via POST are published, not drafts
  };

  if (noteData.folderId && typeof noteData.folderId === 'string') {
    noteData.folderId = new mongoose.Types.ObjectId(noteData.folderId);
  }

  const note = await Note.create(noteData);
  return note;
}

export async function listNotes(options: NoteListOptions) {
  const query = buildNotesQuery(options);
  const [notes, total] = await Promise.all([
    Note.find(query)
      .skip((options.page - 1) * options.limit)
      .limit(options.limit)
      .sort({ isPinned: -1, [options.sortBy]: options.sortOrder }),
    Note.countDocuments(query),
  ]);

  return {
    notes,
    total,
    page: options.page,
    totalPages: Math.ceil(total / options.limit),
  };
}

export async function getNoteById(noteId: string, userId: mongoose.Types.ObjectId) {
  return findNoteForOwner(noteId, userId);
}

export async function updateNote(noteId: string, userId: mongoose.Types.ObjectId, body: Partial<EditableNote>) {
  const note = await findNoteForOwner(noteId, userId);

  // Create a version before updating (only for significant changes, not drafts)
  const shouldCreateVersion = !note.isDraft && (body.content !== undefined || body.name !== undefined);
  if (shouldCreateVersion) {
    await createVersion(note._id, userId);
  }

  // Process content if it's being updated
  if (body.content !== undefined) {
    const contentType = body.contentType || note.contentType;
    body.content = processContent(body.content, contentType);
  }

  // Convert folderId to ObjectId if it's a string
  if (body.folderId !== undefined && body.folderId !== null && typeof body.folderId === 'string') {
    body.folderId = new mongoose.Types.ObjectId(body.folderId) as any;
  }

  // When manually updating a note (not auto-save), mark as published (not draft)
  note.set({
    ...body,
    isDraft: false
  });
  await note.save();
  return note;
}

export async function deleteNote(noteId: string, userId: mongoose.Types.ObjectId): Promise<void> {
  const note = await findNoteForOwner(noteId, userId);

  // Delete all attachments associated with this note
  await deleteNoteAttachments(note._id);

  await note.deleteOne();
}

/**
 * Auto-save a note (create or update with relaxed validation)
 * This endpoint allows saving incomplete notes (drafts)
 */
export async function autoSaveNote(
  userId: mongoose.Types.ObjectId,
  noteId: string | null,
  body: Partial<NewNote>
): Promise<INote> {
  const contentType = body.contentType || "plain";

  if (noteId) {
    // Update existing note
    const note = await findNoteForOwner(noteId, userId);

    if (body.content !== undefined) {
      body.content = processContent(body.content, contentType);
    }

    // Convert folderId to ObjectId if it's a string
    if (body.folderId !== undefined && body.folderId !== null && typeof body.folderId === 'string') {
      body.folderId = new mongoose.Types.ObjectId(body.folderId) as any;
    }

    note.set({
      ...body,
      isDraft: true,
      lastAutoSavedAt: new Date(),
    });

    await note.save({ validateBeforeSave: false }); // Skip validation for drafts
    return note;
  } else {
    // Create new draft note with minimal requirements
    const processedContent = body.content ? processContent(body.content, contentType) : "Draft content pending...";

    // Convert folderId to ObjectId if it's a string
    const noteData: any = {
      name: body.name || "Untitled Draft",
      content: processedContent,
      contentType,
      userId,
      isDraft: true,
      lastAutoSavedAt: new Date(),
      ...body,
    };

    if (noteData.folderId && typeof noteData.folderId === 'string') {
      noteData.folderId = new mongoose.Types.ObjectId(noteData.folderId);
    }

    const note = await Note.create(noteData);

    return note;
  }
}

/**
 * Publish a draft note (mark as non-draft and validate)
 */
export async function publishDraft(noteId: string, userId: mongoose.Types.ObjectId): Promise<INote> {
  const note = await findNoteForOwner(noteId, userId);

  if (!note.isDraft) {
    throw new ServiceError(400, "Note is not a draft", { error: "Note is already published" });
  }

  note.isDraft = false;
  await note.save(); // This will run full validation
  return note;
}

async function findNoteForOwner(noteId: string, userId: mongoose.Types.ObjectId) {
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) throw new ServiceError(404, "Note not found", { error: "Note not found" });
  return note;
}

function buildNotesQuery(options: NoteListOptions): FilterQuery<INote> {
  const query: FilterQuery<INote> = {
    userId: options.userId,
    // Exclude drafts from list - drafts are auto-saved versions that shouldn't appear in main list
    isDraft: { $ne: true }
  };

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

  if (options.tags && options.tags.length > 0) {
    query.tags = { $in: options.tags.map((id) => new mongoose.Types.ObjectId(id)) };
  }

  if (options.folderId !== undefined) {
    query.folderId = options.folderId ? new mongoose.Types.ObjectId(options.folderId) : null;
  }

  return query;
}
