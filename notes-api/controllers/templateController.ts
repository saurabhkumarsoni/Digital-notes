import { Request, Response } from "express";
import templateService from "../services/templateService";
import {
  createTemplateSchema,
  updateTemplateSchema,
  getTemplatesQuerySchema,
  saveNoteAsTemplateSchema,
  createNoteFromTemplateSchema,
} from "../validators/templateValidator";
import { ZodError } from "zod";

/**
 * @route POST /api/templates
 * @desc Create a new template
 */
export const createTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = createTemplateSchema.parse(req.body);

    const template = await templateService.createTemplate({
      ...validatedData,
      createdBy: userId,
    });

    res.status(201).json({
      success: true,
      message: "Template created successfully",
      data: template,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.issues,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to create template",
    });
  }
};

/**
 * @route GET /api/templates
 * @desc Get templates with filters
 */
export const getTemplates = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const validatedQuery = getTemplatesQuerySchema.parse(req.query);

    // Parse comma-separated tags
    const tags = validatedQuery.tags ? (validatedQuery.tags as string).split(",") : undefined;

    // If not authenticated, only show public templates
    const isPublic = userId ? validatedQuery.isPublic : true;

    const result = await templateService.getTemplates({
      ...validatedQuery,
      tags,
      isPublic,
      createdBy: validatedQuery.isPublic === false && userId ? userId : undefined,
    });

    res.status(200).json({
      success: true,
      data: result.templates,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.issues,
      });
      return;
    }

    console.error("Failed to get templates:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get templates",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * @route GET /api/templates/popular
 * @desc Get popular templates (public access)
 */
export const getPopularTemplates = async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const templates = await templateService.getPopularTemplates(limit);

    res.status(200).json({
      success: true,
      count: templates.length,
      data: templates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get popular templates",
    });
  }
};

/**
 * @route GET /api/templates/:id
 * @desc Get template by ID
 */
export const getTemplateById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const templateId = Array.isArray(id) ? id[0] : id;

    const template = await templateService.getTemplateById(templateId);

    if (!template) {
      res.status(404).json({
        success: false,
        message: "Template not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: template,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get template",
    });
  }
};

/**
 * @route PUT /api/templates/:id
 * @desc Update template
 */
export const updateTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const templateId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = updateTemplateSchema.parse(req.body);

    const template = await templateService.updateTemplate(templateId, userId, validatedData);

    res.status(200).json({
      success: true,
      message: "Template updated successfully",
      data: template,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.issues,
      });
      return;
    }

    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to update template",
    });
  }
};

/**
 * @route DELETE /api/templates/:id
 * @desc Delete template
 */
export const deleteTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const templateId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    await templateService.deleteTemplate(templateId, userId);

    res.status(200).json({
      success: true,
      message: "Template deleted successfully",
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to delete template",
    });
  }
};

/**
 * @route POST /api/notes/:id/save-as-template
 * @desc Save note as template
 */
export const saveNoteAsTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = saveNoteAsTemplateSchema.parse(req.body);

    const template = await templateService.saveNoteAsTemplate(noteId, userId, validatedData);

    res.status(201).json({
      success: true,
      message: "Note saved as template successfully",
      data: template,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.issues,
      });
      return;
    }

    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to save note as template",
    });
  }
};

/**
 * @route POST /api/templates/:id/create-note
 * @desc Create note from template
 */
export const createNoteFromTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const templateId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = createNoteFromTemplateSchema.parse(req.body);

    const note = await templateService.createNoteFromTemplate({
      templateId,
      userId,
      ...validatedData,
    });

    res.status(201).json({
      success: true,
      message: "Note created from template successfully",
      data: note,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.issues,
      });
      return;
    }

    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to create note from template",
    });
  }
};
