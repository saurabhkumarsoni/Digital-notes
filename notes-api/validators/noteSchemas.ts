import { z } from "zod";
import {
  NOTE_CATEGORIES,
  NOTE_COLORS,
  NOTE_CONTENT_MAX_LENGTH,
  NOTE_CONTENT_MIN_LENGTH,
  NOTE_CONTENT_TYPES,
  NOTE_PRIORITIES,
  NOTE_TITLE_MAX_LENGTH,
  NOTE_TITLE_MIN_LENGTH,
} from "@/models/noteModel";

const titleSchema = z.string().trim().min(NOTE_TITLE_MIN_LENGTH).max(NOTE_TITLE_MAX_LENGTH);
const contentSchema = z.string().refine((value) =>
  value.trim().length >= NOTE_CONTENT_MIN_LENGTH && value.length <= NOTE_CONTENT_MAX_LENGTH,
);

const folderIdField = z.union([
  z.string().regex(/^[a-f\d]{24}$/i, "Invalid folder ID"),
  z.null(),
]);

export const noteFieldsSchema = z.object({
  name: titleSchema.optional(),
  content: contentSchema.optional(),
  contentType: z.enum(NOTE_CONTENT_TYPES).optional(),
  category: z.enum(NOTE_CATEGORIES).optional(),
  priority: z.enum(NOTE_PRIORITIES).optional(),
  color: z.enum(NOTE_COLORS).optional(),
  reminderAt: z.string().refine((value) => !Number.isNaN(Date.parse(value))).nullable().optional(),
  isPinned: z.boolean().optional(),
  isImportant: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  tags: z.array(z.string().regex(/^[a-f\d]{24}$/i, "Invalid tag ID")).optional(),
  folderId: folderIdField.optional(),
});

export const createNoteSchema = noteFieldsSchema.extend({
  name: titleSchema,
  content: contentSchema,
});

export const updateNoteSchema = noteFieldsSchema.refine(
  (fields) => Object.keys(fields).length > 0,
);

const validDateQuery = z.string().refine((value) => !Number.isNaN(Date.parse(value)));

const listQueryFields = {
  page: z.string().regex(/^\d+$/).optional()
    .transform((value) => Math.max(1, Number(value) || 1)),
  limit: z.string().regex(/^\d+$/).optional()
    .transform((value) => Math.min(100, Math.max(1, Number(value) || 12))),
  sortBy: z.enum(["createdAt", "updatedAt", "name"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  view: z.enum(["all", "pinned", "important", "archived"]).default("all"),
  fromDate: validDateQuery.optional(),
  toDate: validDateQuery.optional(),
  search: z.string().max(100).optional(),
  query: z.string().max(100).optional(),
  tags: z.string().optional().transform((value) => value ? value.split(",").filter(Boolean) : []),
  folderId: z.union([
    z.string().regex(/^[a-f\d]{24}$/i, "Invalid folder ID"),
    z.literal("null"),
    z.null(),
  ]).optional().transform((value) => value === "null" || value === null ? null : value),
};

export const noteListQuerySchema = z.object(listQueryFields).refine(
  ({ fromDate, toDate }) => !fromDate || !toDate || new Date(fromDate) <= new Date(toDate),
).transform(({ search, query, ...options }) => ({
  ...options,
  searchTerm: search ?? query ?? "",
}));

export const noteIdParamsSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i),
});

export type NoteListQuery = z.infer<typeof noteListQuerySchema>;

// Auto-save schema with relaxed validation
export const autoSaveNoteSchema = z.object({
  noteId: z.union([z.string().regex(/^[a-f\d]{24}$/i), z.null()]).optional(),
  name: z.string().trim().max(NOTE_TITLE_MAX_LENGTH).optional(),
  content: z.string().max(NOTE_CONTENT_MAX_LENGTH).optional(),
  contentType: z.enum(NOTE_CONTENT_TYPES).optional(),
  category: z.enum(NOTE_CATEGORIES).optional(),
  priority: z.enum(NOTE_PRIORITIES).optional(),
  color: z.enum(NOTE_COLORS).optional(),
  tags: z.array(z.string().regex(/^[a-f\d]{24}$/i, "Invalid tag ID")).optional(),
  folderId: folderIdField.optional(),
});
