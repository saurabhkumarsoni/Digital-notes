import type { Request, Response } from "express";
import * as versionService from "@/services/versionService";

export async function listVersions(req: Request, res: Response): Promise<void> {
  const versions = await versionService.listVersions(String(req.params.noteId), req.user._id);
  res.json({ success: true, data: versions });
}

export async function getVersion(req: Request, res: Response): Promise<void> {
  const version = await versionService.getVersion(
    String(req.params.noteId),
    Number(req.params.versionNumber),
    req.user._id
  );
  res.json({ success: true, data: version });
}

export async function restoreVersion(req: Request, res: Response): Promise<void> {
  const note = await versionService.restoreVersion(
    String(req.params.noteId),
    Number(req.params.versionNumber),
    req.user._id
  );
  res.json({ success: true, data: note });
}
