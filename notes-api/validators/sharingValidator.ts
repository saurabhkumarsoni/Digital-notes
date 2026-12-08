import { z } from "zod";
import { SHARE_PERMISSIONS } from "../models/sharedNoteModel";

export const shareNoteSchema = z.object({
  sharedWithEmail: z.string().email("Invalid email address"),
  permission: z.enum(SHARE_PERMISSIONS, {
    message: "Permission must be one of: view, comment, edit, admin",
  }),
  expiresAt: z
    .string()
    .datetime()
    .optional()
    .transform((val) => (val ? new Date(val) : null)),
});

export const updateShareSchema = z.object({
  permission: z.enum(SHARE_PERMISSIONS).optional(),
  expiresAt: z
    .string()
    .datetime()
    .nullable()
    .optional()
    .transform((val) => (val === null ? null : val ? new Date(val) : undefined)),
});

export const publicLinkSchema = z.object({
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(50, "Password must be at most 50 characters")
    .optional()
    .nullable(),
});

export const accessPublicNoteSchema = z.object({
  password: z.string().optional(),
});

export type ShareNoteInput = z.infer<typeof shareNoteSchema>;
export type UpdateShareInput = z.infer<typeof updateShareSchema>;
export type PublicLinkInput = z.infer<typeof publicLinkSchema>;
export type AccessPublicNoteInput = z.infer<typeof accessPublicNoteSchema>;
