import type { Request, Response } from "express";
import {
  getUserProfile,
  updateUserProfile,
  updateUserProfileImage,
  deleteProfileImage,
} from "../services/profileService.js";
import type { ProfileUpdate } from "../services/profileService.js";

export async function getProfile(req: Request, res: Response): Promise<void> {
  res.json(await getUserProfile(req.user._id));
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const profile = await updateUserProfile(req.user._id, req.body as ProfileUpdate);
  res.json(profile);
}

export async function uploadProfileImage(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    res.status(400).json({ message: "Choose an image to upload" });
    return;
  }

  try {
    const profile = await updateUserProfileImage(req.user._id, req.file.filename);
    res.json(profile);
  } catch (error) {
    await deleteProfileImage(`/uploads/profiles/${req.file.filename}`);
    throw error;
  }
}
