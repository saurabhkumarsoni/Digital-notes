import type { Request, Response } from "express";
import * as tagService from "@/services/tagService";

export async function createTag(req: Request, res: Response): Promise<void> {
  const tag = await tagService.createTag(req.user._id, req.body);
  res.status(201).json({ success: true, data: tag });
}

export async function listTags(req: Request, res: Response): Promise<void> {
  const tags = await tagService.listTags(req.user._id);
  res.json({ success: true, data: tags });
}

export async function getTag(req: Request, res: Response): Promise<void> {
  const tag = await tagService.getTagById(String(req.params.id), req.user._id);
  res.json({ success: true, data: tag });
}

export async function updateTag(req: Request, res: Response): Promise<void> {
  const tag = await tagService.updateTag(String(req.params.id), req.user._id, req.body);
  res.json({ success: true, data: tag });
}

export async function deleteTag(req: Request, res: Response): Promise<void> {
  await tagService.deleteTag(String(req.params.id), req.user._id);
  res.json({ success: true, message: "Tag deleted successfully" });
}
