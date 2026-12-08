import mongoose from "mongoose";

export const NOTE_CATEGORIES = ["Personal", "Work", "Ideas", "Meetings", "Other"] as const;
export const NOTE_PRIORITIES = ["Low", "Medium", "High"] as const;
export const NOTE_COLORS = ["#fff1a8", "#d3f1df", "#d8e8ff", "#f8d9e8", "#e7dcfb", "#ffe0c2"] as const;
export const NOTE_CONTENT_TYPES = ["plain", "markdown", "html"] as const;
export const NOTE_TITLE_MIN_LENGTH = 3;
export const NOTE_TITLE_MAX_LENGTH = 120;
export const NOTE_CONTENT_MIN_LENGTH = 10;
export const NOTE_CONTENT_MAX_LENGTH = 50000; // Increased for rich content

export type NoteCategory = (typeof NOTE_CATEGORIES)[number];
export type NotePriority = (typeof NOTE_PRIORITIES)[number];
export type NoteColor = (typeof NOTE_COLORS)[number];
export type NoteContentType = (typeof NOTE_CONTENT_TYPES)[number];

export interface INote {
  name: string;
  content: string;
  contentType: NoteContentType;
  category: NoteCategory;
  priority: NotePriority;
  color: NoteColor;
  reminderAt: Date | null;
  isPinned: boolean;
  isImportant: boolean;
  isArchived: boolean;
  userId: mongoose.Types.ObjectId;
  // Phase 1: Tags and organization
  tags: mongoose.Types.ObjectId[];
  folderId: mongoose.Types.ObjectId | null;
  // Phase 1: Auto-save
  isDraft: boolean;
  lastAutoSavedAt: Date | null;
  // Phase 2: Sharing
  isPublic: boolean;
  publicId: string | null;
  publicPassword: string | null;
  sharedWith: mongoose.Types.ObjectId[];
  lastEditedBy: mongoose.Types.ObjectId | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const noteSchema = new mongoose.Schema<INote>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: NOTE_TITLE_MIN_LENGTH,
      maxlength: NOTE_TITLE_MAX_LENGTH,
    },
    content: {
      type: String,
      required: true,
      maxlength: NOTE_CONTENT_MAX_LENGTH,
      validate: {
        validator: (content: string) => content.trim().length >= NOTE_CONTENT_MIN_LENGTH,
        message: `Content must contain at least ${NOTE_CONTENT_MIN_LENGTH} characters`,
      },
    },
    contentType: {
      type: String,
      enum: NOTE_CONTENT_TYPES,
      default: "plain",
    },
    category: {
      type: String,
      enum: NOTE_CATEGORIES,
      default: "Personal",
    },
    priority: { type: String, enum: NOTE_PRIORITIES, default: "Medium" },
    color: {
      type: String,
      enum: NOTE_COLORS,
      default: "#fff1a8",
    },
    reminderAt: { type: Date, default: null },
    isPinned: { type: Boolean, default: false },
    isImportant: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tags: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Tag",
      default: [],
    },
    folderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Folder",
      default: null,
    },
    isDraft: {
      type: Boolean,
      default: false,
    },
    lastAutoSavedAt: {
      type: Date,
      default: null,
    },
    // Phase 2: Sharing fields
    isPublic: {
      type: Boolean,
      default: false,
    },
    publicId: {
      type: String,
      default: null,
      unique: true,
      sparse: true, // Allow multiple null values
    },
    publicPassword: {
      type: String,
      default: null,
      select: false, // Don't include in queries by default
    },
    sharedWith: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "SharedNote",
      default: [],
    },
    lastEditedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

noteSchema.index({ userId: 1, isArchived: 1, isPinned: -1, createdAt: -1 });
noteSchema.index({ userId: 1, isArchived: 1, isImportant: 1, createdAt: -1 });
// Text index for full-text search
noteSchema.index({ name: "text", content: "text" }, { weights: { name: 10, content: 5 } });

const Note = mongoose.model<INote>("Note", noteSchema);
export default Note;
