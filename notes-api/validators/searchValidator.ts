import { z } from "zod";
import { NOTE_CATEGORIES, NOTE_PRIORITIES } from "../models/noteModel";

export const searchNotesSchema = z.object({
  q: z.string().min(1, "Search query is required").max(200, "Query too long"),
  category: z.enum(NOTE_CATEGORIES).optional(),
  priority: z.enum(NOTE_PRIORITIES).optional(),
  tags: z.string().optional(), // Comma-separated tag IDs
  folderId: z.string().optional(),
  fromDate: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  toDate: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  page: z.string().optional().transform((val) => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 20)),
});

export const searchSuggestionsSchema = z.object({
  q: z.string().min(2, "Query must be at least 2 characters").max(100),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 5)),
});

export type SearchNotesQuery = z.infer<typeof searchNotesSchema>;
export type SearchSuggestionsQuery = z.infer<typeof searchSuggestionsSchema>;
