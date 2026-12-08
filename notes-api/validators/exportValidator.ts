import { z } from "zod";
import { EXPORT_FORMATS } from "../models/exportJobModel";

export const createExportSchema = z.object({
  noteIds: z.array(z.string()).min(1, "At least one note ID is required").max(50, "Maximum 50 notes per export"),
  format: z.enum(EXPORT_FORMATS, {
    message: "Invalid export format. Must be one of: pdf, html, markdown, zip",
  }),
});

export type CreateExportInput = z.infer<typeof createExportSchema>;
