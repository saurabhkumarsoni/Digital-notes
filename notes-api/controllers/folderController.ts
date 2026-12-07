import type { Request, Response } from "express";
import * as folderService from "@/services/folderService";

export async function createFolder(req: Request, res: Response): Promise<void> {
  const folder = await folderService.createFolder(req.user._id, req.body);
  res.status(201).json({ success: true, data: folder });
}

export async function listFolders(req: Request, res: Response): Promise<void> {
  const folders = await folderService.listFolders(req.user._id);
  res.json({ success: true, data: folders });
}

export async function getFolder(req: Request, res: Response): Promise<void> {
  const folder = await folderService.getFolderById(String(req.params.id), req.user._id);
  res.json({ success: true, data: folder });
}

export async function updateFolder(req: Request, res: Response): Promise<void> {
  const folder = await folderService.updateFolder(String(req.params.id), req.user._id, req.body);
  res.json({ success: true, data: folder });
}

export async function deleteFolder(req: Request, res: Response): Promise<void> {
  await folderService.deleteFolder(String(req.params.id), req.user._id);
  res.json({ success: true, message: "Folder deleted successfully" });
}
