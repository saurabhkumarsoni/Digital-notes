import mongoose from "mongoose";

export const NOTE_CATEGORIES = ["Personal", "Work", "Ideas", "Meetings", "Other"] as const;
export const NOTE_PRIORITIES = ["Low", "Medium", "High"] as const;
export const NOTE_COLORS = ["#fff1a8", "#d3f1df", "#d8e8ff", "#f8d9e8", "#e7dcfb", "#ffe0c2"] as const;
export const NOTE_TITLE_MIN_LENGTH = 3;
export const NOTE_TITLE_MAX_LENGTH = 120;
export const NOTE_CONTENT_MIN_LENGTH = 10;
export const NOTE_CONTENT_MAX_LENGTH = 10000;

export type NoteCategory = (typeof NOTE_CATEGORIES)[number];
export type NotePriority = (typeof NOTE_PRIORITIES)[number];
export type NoteColor = (typeof NOTE_COLORS)[number];

export interface INote {
  name: string;
  content: string;
  category: NoteCategory;
  priority: NotePriority;
  color: NoteColor;
  reminderAt: Date | null;
  isPinned: boolean;
  isImportant: boolean;
  isArchived: boolean;
  userId: mongoose.Types.ObjectId;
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
  },
  { timestamps: true }
);

noteSchema.index({ userId: 1, isArchived: 1, isPinned: -1, createdAt: -1 });
noteSchema.index({ userId: 1, isArchived: 1, isImportant: 1, createdAt: -1 });

const Note = mongoose.model<INote>("Note", noteSchema);
export default Note;
