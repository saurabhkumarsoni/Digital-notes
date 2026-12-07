import mongoose from "mongoose";
import Folder from "@/models/folderModel";
import Note from "@/models/noteModel";
import type { IFolder } from "@/models/folderModel";
import ServiceError from "@/services/serviceError";

type NewFolder = Pick<IFolder, "name"> & Partial<Pick<IFolder, "parentId">>;
type EditableFolder = Partial<Pick<IFolder, "name" | "parentId">>;

export async function createFolder(userId: mongoose.Types.ObjectId, body: NewFolder) {
  // Validate parent folder exists and belongs to user
  if (body.parentId) {
    const parent = await Folder.findOne({ _id: body.parentId, userId });
    if (!parent) {
      throw new ServiceError(404, "Parent folder not found", { error: "Parent folder not found" });
    }
  }

  try {
    const folder = await Folder.create({ ...body, userId });
    return folder;
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === 11000) {
      throw new ServiceError(409, "Folder already exists", {
        error: "A folder with this name already exists in this location",
      });
    }
    throw error;
  }
}

export async function listFolders(userId: mongoose.Types.ObjectId) {
  const folders = await Folder.find({ userId }).sort({ name: 1 }).lean();
  return buildFolderTree(folders);
}

export async function getFolderById(folderId: string, userId: mongoose.Types.ObjectId) {
  return findFolderForOwner(folderId, userId);
}

export async function updateFolder(folderId: string, userId: mongoose.Types.ObjectId, body: EditableFolder) {
  const folder = await findFolderForOwner(folderId, userId);

  // Prevent circular references
  if (body.parentId && body.parentId.toString() === folderId) {
    throw new ServiceError(400, "Invalid parent folder", { error: "A folder cannot be its own parent" });
  }

  // Check if moving to a descendant (circular reference)
  if (body.parentId) {
    const isDescendant = await checkIsDescendant(folderId, body.parentId.toString(), userId);
    if (isDescendant) {
      throw new ServiceError(400, "Invalid parent folder", { error: "Cannot move folder to its own descendant" });
    }

    // Validate parent exists
    const parent = await Folder.findOne({ _id: body.parentId, userId });
    if (!parent) {
      throw new ServiceError(404, "Parent folder not found", { error: "Parent folder not found" });
    }
  }

  // Check for name conflicts in new location
  if (body.name && body.name !== folder.name) {
    const targetParentId = body.parentId !== undefined ? body.parentId : folder.parentId;
    const existing = await Folder.findOne({ userId, parentId: targetParentId, name: body.name });
    if (existing) {
      throw new ServiceError(409, "Folder name already exists", {
        error: "A folder with this name already exists in this location",
      });
    }
  }

  folder.set(body);
  await folder.save();
  return folder;
}

export async function deleteFolder(folderId: string, userId: mongoose.Types.ObjectId): Promise<void> {
  const folder = await findFolderForOwner(folderId, userId);

  // Move all notes in this folder to root (null folderId)
  await Note.updateMany({ userId, folderId: folder._id }, { $set: { folderId: null } });

  // Move all child folders to root
  await Folder.updateMany({ userId, parentId: folder._id }, { $set: { parentId: null } });

  await folder.deleteOne();
}

async function findFolderForOwner(folderId: string, userId: mongoose.Types.ObjectId) {
  if (!mongoose.Types.ObjectId.isValid(folderId)) {
    throw new ServiceError(400, "Invalid folder ID", { error: "Invalid folder ID format" });
  }
  const folder = await Folder.findOne({ _id: folderId, userId });
  if (!folder) throw new ServiceError(404, "Folder not found", { error: "Folder not found" });
  return folder;
}

// Check if targetId is a descendant of ancestorId
async function checkIsDescendant(
  ancestorId: string,
  targetId: string,
  userId: mongoose.Types.ObjectId
): Promise<boolean> {
  let currentId: string | null = targetId;

  while (currentId) {
    if (currentId === ancestorId) {
      return true;
    }
    const folder: IFolder | null = await Folder.findOne({ _id: currentId, userId });
    if (!folder) break;
    currentId = folder.parentId?.toString() || null;
  }

  return false;
}

// Build hierarchical folder tree
function buildFolderTree(folders: (IFolder & { _id: mongoose.Types.ObjectId })[]): unknown[] {
  const folderMap = new Map<string, Record<string, unknown>>();
  const rootFolders: unknown[] = [];

  // Create map and add children array
  folders.forEach((folder) => {
    const folderWithChildren = { ...folder, children: [] };
    folderMap.set(folder._id.toString(), folderWithChildren);
  });

  // Build tree structure
  folders.forEach((folder) => {
    const folderWithChildren = folderMap.get(folder._id.toString());
    if (!folderWithChildren) return;

    if (!folder.parentId) {
      rootFolders.push(folderWithChildren);
    } else {
      const parent = folderMap.get(folder.parentId.toString());
      if (parent && Array.isArray(parent.children)) {
        parent.children.push(folderWithChildren);
      } else {
        // Parent not found, treat as root
        rootFolders.push(folderWithChildren);
      }
    }
  });

  return rootFolders;
}
