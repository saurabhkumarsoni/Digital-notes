import mongoose from "mongoose";
import { basename, join } from "node:path";
import { unlink } from "node:fs/promises";
import User from "@/models/userModel";
import ServiceError from "@/services/serviceError";

const profileImageDirectory = join(process.cwd(), "uploads", "profiles");

export interface ProfileUpdate {
  firstName?: string;
  lastName?: string;
  userId?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userId: string;
  profileImage: string | null;
  role: "user" | "admin";
}

export async function getUserProfile(userId: mongoose.Types.ObjectId): Promise<UserProfile> {
  const user = await User.findById(userId).select("email firstName lastName userId profileImage role");
  if (!user) throw new ServiceError(404, "User profile not found");
  return toProfile(user);
}

export async function updateUserProfile(
  userId: mongoose.Types.ObjectId,
  changes: ProfileUpdate,
): Promise<UserProfile> {
  const user = await User.findById(userId);
  if (!user) throw new ServiceError(404, "User profile not found");

  user.set(changes);
  await user.save();
  return toProfile(user);
}

export async function updateUserProfileImage(
  userId: mongoose.Types.ObjectId,
  fileName: string,
): Promise<UserProfile> {
  const user = await User.findById(userId);
  if (!user) throw new ServiceError(404, "User profile not found");

  const previousImage = user.profileImage;
  user.profileImage = `/uploads/profiles/${fileName}`;
  await user.save();
  await deleteProfileImage(previousImage);
  return toProfile(user);
}

export async function deleteProfileImage(imagePath?: string | null): Promise<void> {
  if (!imagePath?.startsWith("/uploads/profiles/")) return;

  const fileName = imagePath.split("/").pop();
  if (!fileName || basename(fileName) !== fileName) return;

  await unlink(join(profileImageDirectory, fileName)).catch(() => undefined);
}

function toProfile(user: InstanceType<typeof User>): UserProfile {
  return {
    id: user._id.toString(),
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    userId: user.userId,
    profileImage: user.profileImage ?? null,
    role: user.role,
  };
}
