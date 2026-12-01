import mongoose from "mongoose";
import type { FilterQuery } from "mongoose";
import User from "@/models/userModel";
import Note from "@/models/noteModel";
import type { INote } from "@/models/noteModel";
import type { IUser } from "@/models/userModel";
import ServiceError from "@/services/serviceError";
import type { AdminNotesQuery } from "@/validators/adminSchemas";

type NoteOwner = Pick<IUser, "firstName" | "lastName" | "email" | "userId"> & {
  _id: mongoose.Types.ObjectId;
};
type AdminNoteChanges = Omit<Partial<INote>, "userId"> & { userId: string };
type AdminUserRecord = Pick<IUser, "firstName" | "lastName" | "email" | "userId"> & {
  _id: mongoose.Types.ObjectId;
  role?: IUser["role"];
};

function toAdminUser(user: AdminUserRecord) {
  return {
    id: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    userId: user.userId,
    role: user.role ?? "user",
  };
}

export async function listUsers() {
  const users = await User.find()
    .select("firstName lastName email userId role")
    .lean();
  return users.map(toAdminUser);
}

export async function updateUserRole(
  targetUserId: string,
  currentAdminId: mongoose.Types.ObjectId,
  role: "user" | "admin",
) {
  if (new mongoose.Types.ObjectId(targetUserId).equals(currentAdminId)) {
    throw new ServiceError(400, "You cannot change your own role");
  }

  const user = await User.findById(targetUserId);
  if (!user) throw new ServiceError(404, "User not found");

  if (user.role === "admin" && role === "user") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount === 1) {
      throw new ServiceError(400, "At least one admin account must remain");
    }
  }

  user.role = role;
  await user.save();
  return toAdminUser(user);
}

export async function listAllNotes({ search, page, limit }: AdminNotesQuery) {
  const query: FilterQuery<INote> = {};

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = new RegExp(escapedSearch, "i");
    const owners = await User.find({
      $or: [{ firstName: match }, { lastName: match }, { email: match }, { userId: match }],
    }).distinct("_id");
    query.$or = [{ name: match }, { content: match }, { userId: { $in: owners } }];
  }

  const [notes, total] = await Promise.all([
    Note.find(query)
      .populate<{ userId: NoteOwner }>("userId", "firstName lastName email userId")
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Note.countDocuments(query),
  ]);

  return {
    notes: notes.map((note) => ({
      id: note._id.toString(),
      name: note.name,
      content: note.content,
      category: note.category,
      priority: note.priority,
      color: note.color,
      reminderAt: note.reminderAt,
      isPinned: note.isPinned,
      isImportant: note.isImportant,
      isArchived: note.isArchived,
      ownerId: note.userId._id.toString(),
      ownerName: `${note.userId.firstName} ${note.userId.lastName}`,
      ownerEmail: note.userId.email,
      updatedAt: note.updatedAt,
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

export async function updateAnyNote(
  noteId: string,
  changes: AdminNoteChanges,
) {
  const [note, newOwner] = await Promise.all([
    Note.findById(noteId),
    User.findById(changes.userId).select("_id"),
  ]);

  if (!note) throw new ServiceError(404, "Note not found");
  if (!newOwner) throw new ServiceError(404, "Note owner not found");

  const previousOwnerId = note.userId;
  const { userId, ...noteChanges } = changes;
  note.set({ ...noteChanges, userId: newOwner._id });
  await note.save();

  return note;
}
