import { Request, Response } from "express";
import encryptionService from "../services/encryptionService";
import {
  encryptNoteSchema,
  decryptNoteSchema,
  changePasswordSchema,
} from "../validators/encryptionValidator";
import { ZodError } from "zod";

/**
 * @route POST /api/notes/:id/encrypt
 * @desc Encrypt a note with password
 */
export const encryptNote = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = encryptNoteSchema.parse(req.body);

    const result = await encryptionService.encryptNote({
      noteId,
      userId,
      ...validatedData,
    });

    res.status(201).json({
      success: true,
      message: "Note encrypted successfully",
      data: {
        noteId: result.noteId,
        hint: result.hint,
        encryptedAt: result.createdAt,
      },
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
      message: "Failed to encrypt note",
    });
  }
};

/**
 * @route POST /api/notes/:id/decrypt
 * @desc Decrypt a note with password
 */
export const decryptNote = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = decryptNoteSchema.parse(req.body);

    const result = await encryptionService.decryptNote({
      noteId,
      userId,
      password: validatedData.password,
    });

    res.status(200).json({
      success: true,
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
      message: "Failed to decrypt note",
    });
  }
};

/**
 * @route GET /api/notes/:id/encryption-info
 * @desc Get encryption information without decrypting
 */
export const getEncryptionInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const info = await encryptionService.getEncryptionInfo(noteId, userId);

    res.status(200).json({
      success: true,
      data: info,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get encryption info",
    });
  }
};

/**
 * @route PUT /api/notes/:id/change-password
 * @desc Change password for encrypted note
 */
export const changePassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = changePasswordSchema.parse(req.body);

    await encryptionService.changePassword({
      noteId,
      userId,
      ...validatedData,
    });

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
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
      message: "Failed to change password",
    });
  }
};

/**
 * @route DELETE /api/notes/:id/encryption
 * @desc Permanently decrypt a note (remove encryption)
 */
export const removeEncryption = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const noteId = Array.isArray(id) ? id[0] : id;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const { password } = req.body;

    if (!password) {
      res.status(400).json({
        success: false,
        message: "Password is required",
      });
      return;
    }

    await encryptionService.permanentlyDecrypt(noteId, userId, password);

    res.status(200).json({
      success: true,
      message: "Encryption removed successfully",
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
      message: "Failed to remove encryption",
    });
  }
};

/**
 * @route GET /api/notes/encrypted
 * @desc Get all encrypted notes for current user
 */
export const getEncryptedNotes = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const notes = await encryptionService.getUserEncryptedNotes(userId);

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get encrypted notes",
    });
  }
};
