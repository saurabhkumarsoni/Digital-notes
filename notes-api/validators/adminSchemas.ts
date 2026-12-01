import { z } from "zod";
import { noteFieldsSchema } from "@/validators/noteSchemas";

export const updateUserRoleSchema = z.object({
  role: z.enum(["user", "admin"]),
});

export const adminIdSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/),
});

export const adminNotesQuerySchema = z.object({
  search: z.string().trim().max(100).default(""),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

export type AdminNotesQuery = z.infer<typeof adminNotesQuerySchema>;

export const updateAdminNoteSchema = noteFieldsSchema.extend({
  userId: z.string().regex(/^[a-fA-F0-9]{24}$/),
});
