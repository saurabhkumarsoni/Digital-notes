import type { Request, Response } from "express";
import { listAllNotes, listUsers, updateAnyNote, updateUserRole } from "@/services/adminService";
import type { AdminNotesQuery } from "@/validators/adminSchemas";

export async function getUsers(_req: Request, res: Response): Promise<void> {
  res.json(await listUsers());
}

export async function changeUserRole(req: Request, res: Response): Promise<void> {
  const { id } = res.locals.validatedParams as { id: string };
  const user = await updateUserRole(id, req.user._id, req.body.role);
  res.json(user);
}

export async function getAllNotes(_req: Request, res: Response): Promise<void> {
  res.json(await listAllNotes(res.locals.validatedQuery as AdminNotesQuery));
}

export async function editAnyNote(req: Request, res: Response): Promise<void> {
  const { id } = res.locals.validatedParams as { id: string };
  res.json(await updateAnyNote(id, req.body));
}
