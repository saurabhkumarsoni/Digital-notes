import { Request, Response } from "express";
import searchService from "../services/searchService";
import { searchNotesSchema, searchSuggestionsSchema } from "../validators/searchValidator";
import { ZodError } from "zod";

/**
 * @route GET /api/search
 * @desc Full-text search notes
 */
export const searchNotes = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedQuery = searchNotesSchema.parse(req.query);

    // Parse comma-separated tags
    const tags = validatedQuery.tags ? validatedQuery.tags.split(",") : undefined;

    const result = await searchService.searchNotes({
      query: validatedQuery.q,
      userId,
      category: validatedQuery.category,
      priority: validatedQuery.priority,
      tags,
      folderId: validatedQuery.folderId,
      fromDate: validatedQuery.fromDate,
      toDate: validatedQuery.toDate,
      page: validatedQuery.page,
      limit: validatedQuery.limit,
    });

    res.status(200).json({
      success: true,
      ...result,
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
      message: "Search failed",
    });
  }
};

/**
 * @route GET /api/search/suggestions
 * @desc Get search suggestions
 */
export const getSearchSuggestions = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedQuery = searchSuggestionsSchema.parse(req.query);

    const suggestions = await searchService.getSearchSuggestions(
      validatedQuery.q,
      userId,
      validatedQuery.limit
    );

    res.status(200).json({
      success: true,
      data: suggestions,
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
      message: "Failed to get suggestions",
    });
  }
};
