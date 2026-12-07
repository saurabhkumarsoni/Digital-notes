import mongoose from "mongoose";
import NoteVersion from "@/models/noteVersionModel";
import Note from "@/models/noteModel";
import type { INoteVersion } from "@/models/noteVersionModel";
import ServiceError from "@/services/serviceError";

const MAX_VERSIONS_PER_NOTE = 20;

/**
 * Create a new version of a note
 * Called automatically when a note is updated (not on auto-save)
 */
export async function createVersion(
  noteId: mongoose.Types.ObjectId,
  userId: mongoose.Types.ObjectId
): Promise<INoteVersion> {
  const note = await Note.findById(noteId);
  if (!note) {
    throw new ServiceError(404, "Note not found", { error: "Note not found" });
  }

  // Get the current version number
  const latestVersion = await NoteVersion.findOne({ noteId }).sort({ versionNumber: -1 });
  const versionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;

  // Create the version
  const version = await NoteVersion.create({
    noteId,
    content: note.content,
    contentType: note.contentType,
    name: note.name,
    versionNumber,
    createdBy: userId,
  });

  // Cleanup old versions (keep only last MAX_VERSIONS_PER_NOTE)
  await cleanupOldVersions(noteId);

  return version;
}

/**
 * List all versions of a note
 */
export async function listVersions(noteId: string, userId: mongoose.Types.ObjectId) {
  if (!mongoose.Types.ObjectId.isValid(noteId)) {
    throw new ServiceError(400, "Invalid note ID", { error: "Invalid note ID format" });
  }

  // Verify note ownership
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) {
    throw new ServiceError(404, "Note not found", { error: "Note not found" });
  }

  const versions = await NoteVersion.find({ noteId }).sort({ versionNumber: -1 }).limit(MAX_VERSIONS_PER_NOTE);

  return versions;
}

/**
 * Get a specific version
 */
export async function getVersion(
  noteId: string,
  versionNumber: number,
  userId: mongoose.Types.ObjectId
): Promise<INoteVersion> {
  if (!mongoose.Types.ObjectId.isValid(noteId)) {
    throw new ServiceError(400, "Invalid note ID", { error: "Invalid note ID format" });
  }

  // Verify note ownership
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) {
    throw new ServiceError(404, "Note not found", { error: "Note not found" });
  }

  const version = await NoteVersion.findOne({ noteId, versionNumber });
  if (!version) {
    throw new ServiceError(404, "Version not found", { error: "Version not found" });
  }

  return version;
}

/**
 * Restore a note from a specific version
 */
export async function restoreVersion(
  noteId: string,
  versionNumber: number,
  userId: mongoose.Types.ObjectId
) {
  if (!mongoose.Types.ObjectId.isValid(noteId)) {
    throw new ServiceError(400, "Invalid note ID", { error: "Invalid note ID format" });
  }

  // Get the version
  const version = await NoteVersion.findOne({ noteId, versionNumber });
  if (!version) {
    throw new ServiceError(404, "Version not found", { error: "Version not found" });
  }

  // Get the note and verify ownership
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) {
    throw new ServiceError(404, "Note not found", { error: "Note not found" });
  }

  // Create a version of current state before restoring
  await createVersion(new mongoose.Types.ObjectId(noteId), userId);

  // Restore the content from the version
  note.content = version.content;
  note.contentType = version.contentType as "plain" | "markdown" | "html";
  note.name = version.name;
  await note.save();

  return note;
}

/**
 * Delete old versions, keeping only the most recent MAX_VERSIONS_PER_NOTE
 */
async function cleanupOldVersions(noteId: mongoose.Types.ObjectId): Promise<void> {
  const versions = await NoteVersion.find({ noteId }).sort({ versionNumber: -1 });

  if (versions.length > MAX_VERSIONS_PER_NOTE) {
    const versionsToDelete = versions.slice(MAX_VERSIONS_PER_NOTE);
    const idsToDelete = versionsToDelete.map((v) => v._id);
    await NoteVersion.deleteMany({ _id: { $in: idsToDelete } });
  }
}
