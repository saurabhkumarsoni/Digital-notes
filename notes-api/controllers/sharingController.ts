import { Request, Response } from "express";
import sharingService from "../services/sharingService";
import {
  shareNoteSchema,
  updateShareSchema,
  publicLinkSchema,
  accessPublicNoteSchema,
} from "../validators/sharingValidator";
import { ZodError } from "zod";

/**
 * @route POST /api/notes/:id/share
 * @desc Share a note with another user
 */
export const shareNote = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = shareNoteSchema.parse(req.body);

    const share = await sharingService.shareNote({
      noteId,
      ownerId: userId,
      sharedBy: userId,
      ...validatedData,
    });

    res.status(201).json({
      success: true,
      message: "Note shared successfully",
      data: share,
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
      message: "Failed to share note",
    });
  }
};

/**
 * @route GET /api/notes/:id/shares
 * @desc Get all shares for a note
 */
export const getNoteShares = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const shares = await sharingService.getNoteShares(noteId, userId);

    res.status(200).json({
      success: true,
      data: shares,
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
      message: "Failed to get shares",
    });
  }
};

/**
 * @route GET /api/notes/shared-with-me
 * @desc Get all notes shared with the current user
 */
export const getSharedWithMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const notes = await sharingService.getSharedWithMe(userId);

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get shared notes",
    });
  }
};

/**
 * @route PUT /api/shares/:id
 * @desc Update share permissions
 */
export const updateShare = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const shareId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = updateShareSchema.parse(req.body);

    const share = await sharingService.updateShare(
      {
        shareId,
        ...validatedData,
      },
      userId
    );

    res.status(200).json({
      success: true,
      message: "Share updated successfully",
      data: share,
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
      message: "Failed to update share",
    });
  }
};

/**
 * @route DELETE /api/shares/:id
 * @desc Revoke a share
 */
export const revokeShare = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const shareId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    await sharingService.revokeShare(shareId, userId);

    res.status(200).json({
      success: true,
      message: "Share revoked successfully",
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
      message: "Failed to revoke share",
    });
  }
};

/**
 * @route POST /api/notes/:id/public-link
 * @desc Generate a public link for a note
 */
export const generatePublicLink = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = publicLinkSchema.parse(req.body);

    const result = await sharingService.generatePublicLink({
      noteId,
      userId,
      ...validatedData,
    });

    res.status(201).json({
      success: true,
      message: "Public link generated successfully",
      data: result,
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
      message: "Failed to generate public link",
    });
  }
};

/**
 * @route DELETE /api/notes/:id/public-link
 * @desc Remove public access from a note
 */
export const removePublicAccess = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    await sharingService.removePublicAccess(noteId, userId);

    res.status(200).json({
      success: true,
      message: "Public access removed successfully",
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
      message: "Failed to remove public access",
    });
  }
};

/**
 * @route POST /api/public/:publicId
 * @desc Access a public note (with optional password)
 */
export const accessPublicNote = async (req: Request, res: Response): Promise<void> => {
  try {
    const { publicId } = req.params;
    const id = Array.isArray(publicId) ? publicId[0] : publicId;
    const validatedData = accessPublicNoteSchema.parse(req.body);

    const note = await sharingService.accessPublicNote(id, validatedData.password);

    res.status(200).json({
      success: true,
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
      message: "Failed to access public note",
    });
  }
};

/**
 * @route GET /api/notes/:id/activity
 * @desc Get activity log for a note
 */
export const getNoteActivity = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;
    const limit = parseInt(req.query.limit as string) || 50;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const activities = await sharingService.getNoteActivity(noteId, userId, limit);

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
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
      message: "Failed to get activity log",
    });
  }
};
