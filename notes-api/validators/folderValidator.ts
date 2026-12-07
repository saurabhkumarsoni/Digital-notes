import { z } from "zod";

const parentIdField = z.union([
  z.string().regex(/^[a-f\d]{24}$/i, "Invalid parent folder ID"),
  z.null(),
]);

export const createFolderSchema = z.object({
  name: z.string().trim().min(1, "Folder name is required").max(50, "Folder name must be at most 50 characters"),
  parentId: parentIdField.optional(),
});

export const updateFolderSchema = z
  .object({
    name: z.string().trim().min(1, "Folder name must not be empty").max(50, "Folder name must be at most 50 characters").optional(),
    parentId: parentIdField.optional(),
  })
  .refine((fields) => Object.keys(fields).length > 0, {
    message: "At least one field must be provided",
  });

export const folderIdSchema = z.object({
  id: z.string().length(24, "Invalid folder ID"),
});
