import { z } from "zod";
import { TAG_COLORS } from "@/models/tagModel";

export const createTagSchema = z.object({
  name: z.string().trim().min(1, "Tag name is required").max(30, "Tag name must be at most 30 characters"),
  color: z.enum(TAG_COLORS).optional(),
});

export const updateTagSchema = z.object({
  name: z.string().trim().min(1, "Tag name must not be empty").max(30, "Tag name must be at most 30 characters").optional(),
  color: z.enum(TAG_COLORS).optional(),
}).refine((fields) => Object.keys(fields).length > 0, {
  message: "At least one field must be provided",
});

export const tagIdSchema = z.object({
  id: z.string().length(24, "Invalid tag ID"),
});
