import mongoose from "mongoose";
import path from "node:path";
import { unlink } from "node:fs/promises";
import Attachment from "@/models/attachmentModel";
import Note from "@/models/noteModel";
import type { IAttachment } from "@/models/attachmentModel";
import ServiceError from "@/services/serviceError";
import { UPLOAD_DIR } from "@/config/multer";

/**
 * Create attachment records for uploaded files
 */
export async function createAttachments(
  noteId: string,
  userId: mongoose.Types.ObjectId,
  files: Express.Multer.File[]
): Promise<IAttachment[]> {
  if (!mongoose.Types.ObjectId.isValid(noteId)) {
    throw new ServiceError(400, "Invalid note ID", { error: "Invalid note ID format" });
  }

  // Verify note exists and belongs to user
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) {
    // Clean up uploaded files
    await Promise.all(files.map((file) => unlink(file.path).catch(() => {})));
    throw new ServiceError(404, "Note not found", { error: "Note not found" });
  }

  const attachments = await Promise.all(
    files.map((file) =>
      Attachment.create({
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        path: path.relative(UPLOAD_DIR, file.path),
        noteId,
        userId,
      })
    )
  );

  return attachments;
}

/**
 * List attachments for a note
 */
export async function listAttachments(noteId: string, userId: mongoose.Types.ObjectId) {
  if (!mongoose.Types.ObjectId.isValid(noteId)) {
    throw new ServiceError(400, "Invalid note ID", { error: "Invalid note ID format" });
  }

  // Verify note exists and belongs to user
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) {
    throw new ServiceError(404, "Note not found", { error: "Note not found" });
  }

  const attachments = await Attachment.find({ noteId }).sort({ uploadedAt: -1 });
  return attachments;
}

/**
 * Get a single attachment
 */
export async function getAttachment(attachmentId: string, userId: mongoose.Types.ObjectId) {
  if (!mongoose.Types.ObjectId.isValid(attachmentId)) {
    throw new ServiceError(400, "Invalid attachment ID", { error: "Invalid attachment ID format" });
  }

  const attachment = await Attachment.findOne({ _id: attachmentId, userId });
  if (!attachment) {
    throw new ServiceError(404, "Attachment not found", { error: "Attachment not found" });
  }

  return attachment;
}

/**
 * Delete an attachment
 */
export async function deleteAttachment(attachmentId: string, userId: mongoose.Types.ObjectId): Promise<void> {
  const attachment = await getAttachment(attachmentId, userId);

  // Delete file from disk
  const filePath = path.join(UPLOAD_DIR, attachment.filename);
  try {
    await unlink(filePath);
  } catch (error) {
    // File might already be deleted, continue anyway
    console.error(`Failed to delete file: ${filePath}`, error);
  }

  // Delete database record
  await attachment.deleteOne();
}

/**
 * Delete all attachments for a note (called when note is deleted)
 */
export async function deleteNoteAttachments(noteId: mongoose.Types.ObjectId): Promise<void> {
  const attachments = await Attachment.find({ noteId });

  // Delete files from disk
  await Promise.all(
    attachments.map(async (attachment) => {
      const filePath = path.join(UPLOAD_DIR, attachment.filename);
      try {
        await unlink(filePath);
      } catch (error) {
        console.error(`Failed to delete file: ${filePath}`, error);
      }
    })
  );

  // Delete database records
  await Attachment.deleteMany({ noteId });
}

/**
 * Get file path for download
 */
export function getAttachmentPath(attachment: IAttachment): string {
  return path.join(UPLOAD_DIR, attachment.filename);
}
