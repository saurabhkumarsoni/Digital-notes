import { z } from "zod";
import { TEMPLATE_CATEGORIES } from "../models/templateModel";
import { NOTE_CONTENT_TYPES } from "../models/noteModel";

const templateVariableSchema = z.object({
  name: z.string().min(1).max(50),
  placeholder: z.string().min(1).max(100),
  defaultValue: z.string().max(200).optional(),
});

export const createTemplateSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(100, "Name must be at most 100 characters"),
  description: z.string().min(10, "Description must be at least 10 characters").max(500),
  content: z.string().min(1, "Content is required").max(50000),
  contentType: z.enum(NOTE_CONTENT_TYPES).optional(),
  category: z.enum(TEMPLATE_CATEGORIES, {
    message: "Invalid category",
  }),
  tags: z.array(z.string()).optional(),
  variables: z.array(templateVariableSchema).optional(),
  isPublic: z.boolean().optional(),
});

export const updateTemplateSchema = z
  .object({
    name: z.string().min(3).max(100).optional(),
    description: z.string().min(10).max(500).optional(),
    content: z.string().min(1).max(50000).optional(),
    contentType: z.enum(NOTE_CONTENT_TYPES).optional(),
    category: z.enum(TEMPLATE_CATEGORIES).optional(),
    tags: z.array(z.string()).optional(),
    variables: z.array(templateVariableSchema).optional(),
    isPublic: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const getTemplatesQuerySchema = z.object({
  category: z.enum(TEMPLATE_CATEGORIES).optional(),
  tags: z.string().optional(), // Comma-separated
  search: z.string().max(100).optional(),
  isPublic: z.string().optional().transform((val) => val === undefined ? undefined : val === "true"),
  page: z.string().optional().transform((val) => parseInt(val || "1")),
  limit: z.string().optional().transform((val) => parseInt(val || "20")),
  sortBy: z.enum(["createdAt", "updatedAt", "name", "usageCount"]).optional(),
  order: z.enum(["asc", "desc"]).optional(),
});

export const saveNoteAsTemplateSchema = z.object({
  name: z.string().min(3).max(100).optional(),
  description: z.string().min(10).max(500),
  category: z.enum(TEMPLATE_CATEGORIES),
  tags: z.array(z.string()).optional(),
  variables: z.array(templateVariableSchema).optional(),
  isPublic: z.boolean().optional(),
});

export const createNoteFromTemplateSchema = z.object({
  variables: z.record(z.string(), z.string()).optional(),
  customName: z.string().min(3).max(120).optional(),
});

export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type GetTemplatesQuery = z.infer<typeof getTemplatesQuerySchema>;
export type SaveNoteAsTemplateInput = z.infer<typeof saveNoteAsTemplateSchema>;
export type CreateNoteFromTemplateInput = z.infer<typeof createNoteFromTemplateSchema>;
