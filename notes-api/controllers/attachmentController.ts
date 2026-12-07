import type { Request, Response } from "express";
import * as attachmentService from "@/services/attachmentService";

export async function uploadAttachments(req: Request, res: Response): Promise<void> {
  if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
    res.status(400).json({ message: "No files uploaded" });
    return;
  }

  const attachments = await attachmentService.createAttachments(
    String(req.params.noteId),
    req.user._id,
    req.files as Express.Multer.File[]
  );

  res.status(201).json({ success: true, data: attachments });
}

export async function listAttachments(req: Request, res: Response): Promise<void> {
  const attachments = await attachmentService.listAttachments(String(req.params.noteId), req.user._id);
  res.json({ success: true, data: attachments });
}

export async function downloadAttachment(req: Request, res: Response): Promise<void> {
  const attachment = await attachmentService.getAttachment(String(req.params.id), req.user._id);
  const filePath = attachmentService.getAttachmentPath(attachment);

  res.download(filePath, attachment.originalName);
}

export async function deleteAttachment(req: Request, res: Response): Promise<void> {
  await attachmentService.deleteAttachment(String(req.params.id), req.user._id);
  res.json({ success: true, message: "Attachment deleted successfully" });
}
