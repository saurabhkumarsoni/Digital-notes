import { z } from "zod";

export const encryptNoteSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password must be at most 100 characters"),
  hint: z.string().max(200, "Hint must be at most 200 characters").optional().nullable(),
});

export const decryptNoteSchema = z.object({
  password: z.string().min(1, "Password is required"),
});

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Old password is required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(100, "New password must be at most 100 characters"),
});

export type EncryptNoteInput = z.infer<typeof encryptNoteSchema>;
export type DecryptNoteInput = z.infer<typeof decryptNoteSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
