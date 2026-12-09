import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import SharedNote, { ISharedNote, SharePermission } from "../models/sharedNoteModel";
import Note from "../models/noteModel";
import User from "../models/userModel";
import ActivityLog from "../models/activityLogModel";

export interface ShareNoteInput {
  noteId: string;
  ownerId: string | mongoose.Types.ObjectId;
  sharedWithEmail: string;
  permission: SharePermission;
  sharedBy: string | mongoose.Types.ObjectId;
  expiresAt?: Date | null;
}

export interface UpdateShareInput {
  shareId: string;
  permission?: SharePermission;
  expiresAt?: Date | null;
}

export interface PublicLinkInput {
  noteId: string;
  userId: string | mongoose.Types.ObjectId;
  password?: string | null;
}

export class SharingService {
  /**
   * Share a note with another user by email
   */
  async shareNote(input: ShareNoteInput): Promise<ISharedNote> {
    const { noteId, ownerId, sharedWithEmail, permission, sharedBy, expiresAt } = input;

    // Verify note exists and user is the owner
    const note = await Note.findOne({ _id: noteId, userId: ownerId });
    if (!note) {
      throw new Error("Note not found or you don't have permission to share it");
    }

    // Find user to share with
    const sharedWithUser = await User.findOne({ email: sharedWithEmail });
    if (!sharedWithUser) {
      throw new Error("User not found with email: " + sharedWithEmail);
    }

    // Can't share with yourself
    if (sharedWithUser._id.toString() === ownerId) {
      throw new Error("Cannot share note with yourself");
    }

    // Check if already shared
    const existingShare = await SharedNote.findOne({
      noteId,
      sharedWithUserId: sharedWithUser._id,
      revokedAt: null,
    });

    if (existingShare) {
      throw new Error("Note is already shared with this user");
    }

    // Create share
    const share = await SharedNote.create({
      noteId,
      ownerId,
      sharedWithUserId: sharedWithUser._id,
      permission,
      sharedBy,
      expiresAt: expiresAt || null,
    });

    // Update note's sharedWith array
    await Note.findByIdAndUpdate(noteId, {
      $addToSet: { sharedWith: share._id },
    });

    // Log activity
    await ActivityLog.create({
      noteId,
      userId: sharedBy,
      action: "shared",
      metadata: {
        sharedWithUserId: sharedWithUser._id,
        permission,
      },
    });

    return share;
  }

  /**
   * Get all shares for a note
   */
  async getNoteShares(noteId: string, ownerId: string | mongoose.Types.ObjectId): Promise<ISharedNote[]> {
    // Verify ownership
    const note = await Note.findOne({ _id: noteId, userId: ownerId });
    if (!note) {
      throw new Error("Note not found or you don't have permission");
    }

    const shares = await SharedNote.find({
      noteId,
      revokedAt: null,
    })
      .populate("sharedWithUserId", "email firstName lastName userId")
      .populate("sharedBy", "email firstName lastName")
      .sort({ sharedAt: -1 });

    return shares;
  }

  /**
   * Get all notes shared with a user
   */
  async getSharedWithMe(userId: string | mongoose.Types.ObjectId): Promise<any[]> {
    const shares = await SharedNote.find({
      sharedWithUserId: userId,
      revokedAt: null,
    })
      .populate({
        path: "noteId",
        populate: [
          { path: "userId", select: "email firstName lastName" },
          { path: "tags" },
        ],
      })
      .populate("ownerId", "email firstName lastName")
      .sort({ sharedAt: -1 });

    // Filter out expired shares
    const activeShares = shares.filter((share) => {
      if (!share.expiresAt) return true;
      return new Date(share.expiresAt) > new Date();
    });

    return activeShares.map((share) => ({
      ...((share.noteId as any).toObject()),
      shareInfo: {
        shareId: share._id,
        permission: share.permission,
        sharedAt: share.sharedAt,
        owner: share.ownerId,
      },
    }));
  }

  /**
   * Update share permissions
   */
  async updateShare(input: UpdateShareInput, ownerId: string | mongoose.Types.ObjectId): Promise<ISharedNote> {
    const { shareId, permission, expiresAt } = input;

    const share = await SharedNote.findById(shareId);
    if (!share) {
      throw new Error("Share not found");
    }

    // Verify ownership
    if (share.ownerId.toString() !== ownerId) {
      throw new Error("You don't have permission to update this share");
    }

    // Can't update revoked share
    if (share.revokedAt) {
      throw new Error("Cannot update a revoked share");
    }

    if (permission) share.permission = permission;
    if (expiresAt !== undefined) share.expiresAt = expiresAt;

    await share.save();

    // Log activity
    await ActivityLog.create({
      noteId: share.noteId,
      userId: ownerId,
      action: "edited",
      metadata: {
        type: "share_updated",
        shareId,
        permission,
      },
    });

    return share;
  }

  /**
   * Revoke a share
   */
  async revokeShare(shareId: string, ownerId: string | mongoose.Types.ObjectId): Promise<void> {
    const share = await SharedNote.findById(shareId);
    if (!share) {
      throw new Error("Share not found");
    }

    // Verify ownership
    if (share.ownerId.toString() !== ownerId) {
      throw new Error("You don't have permission to revoke this share");
    }

    // Mark as revoked
    share.revokedAt = new Date();
    await share.save();

    // Remove from note's sharedWith array
    await Note.findByIdAndUpdate(share.noteId, {
      $pull: { sharedWith: share._id },
    });

    // Log activity
    await ActivityLog.create({
      noteId: share.noteId,
      userId: ownerId,
      action: "edited",
      metadata: {
        type: "share_revoked",
        shareId,
      },
    });
  }

  /**
   * Check if user has permission to access a note
   */
  async checkPermission(
    noteId: string,
    userId: string | mongoose.Types.ObjectId
  ): Promise<{ hasAccess: boolean; permission: SharePermission | "owner" | null }> {
    // Check if user is the owner
    const note = await Note.findOne({ _id: noteId, userId });
    if (note) {
      return { hasAccess: true, permission: "owner" };
    }

    // Check if note is shared with user
    const share = await SharedNote.findOne({
      noteId,
      sharedWithUserId: userId,
      revokedAt: null,
    });

    if (!share) {
      return { hasAccess: false, permission: null };
    }

    // Check if expired
    if (share.expiresAt && new Date(share.expiresAt) < new Date()) {
      return { hasAccess: false, permission: null };
    }

    return { hasAccess: true, permission: share.permission };
  }

  /**
   * Generate a public link for a note
   */
  async generatePublicLink(input: PublicLinkInput): Promise<{ publicId: string; publicUrl: string }> {
    const { noteId, userId, password } = input;

    // Verify ownership
    const note = await Note.findOne({ _id: noteId, userId });
    if (!note) {
      throw new Error("Note not found or you don't have permission");
    }

    // Generate unique public ID
    const publicId = nanoid(12);

    // Hash password if provided
    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // Update note
    note.isPublic = true;
    note.publicId = publicId;
    note.publicPassword = hashedPassword;
    await note.save();

    // Log activity
    await ActivityLog.create({
      noteId,
      userId,
      action: "shared",
      metadata: {
        type: "public_link_created",
        hasPassword: !!password,
      },
    });

    const publicUrl = `/api/public/${publicId}`;
    return { publicId, publicUrl };
  }

  /**
   * Remove public access from a note
   */
  async removePublicAccess(noteId: string, userId: string | mongoose.Types.ObjectId): Promise<void> {
    const note = await Note.findOne({ _id: noteId, userId });
    if (!note) {
      throw new Error("Note not found or you don't have permission");
    }

    note.isPublic = false;
    note.publicId = null;
    note.publicPassword = null;
    await note.save();

    // Log activity
    await ActivityLog.create({
      noteId,
      userId,
      action: "edited",
      metadata: {
        type: "public_link_removed",
      },
    });
  }

  /**
   * Access a public note
   */
  async accessPublicNote(publicId: string, password?: string): Promise<any> {
    const note = await Note.findOne({ publicId, isPublic: true })
      .select("+publicPassword")
      .populate("userId", "firstName lastName")
      .populate("tags");

    if (!note) {
      throw new Error("Public note not found");
    }

    // Check password if note is password-protected
    if (note.publicPassword) {
      if (!password) {
        throw new Error("Password required");
      }

      const isPasswordValid = await bcrypt.compare(password, note.publicPassword);
      if (!isPasswordValid) {
        throw new Error("Invalid password");
      }
    }

    // Don't return the password hash
    const noteObject: any = note.toObject();
    noteObject.publicPassword = undefined;

    return noteObject;
  }

  /**
   * Get activity log for a note
   */
  async getNoteActivity(noteId: string, userId: string | mongoose.Types.ObjectId, limit = 50): Promise<any[]> {
    // Verify user has access to the note
    const permission = await this.checkPermission(noteId, userId);
    if (!permission.hasAccess) {
      throw new Error("You don't have permission to view this note's activity");
    }

    const activities = await ActivityLog.find({ noteId })
      .populate("userId", "email firstName lastName")
      .sort({ timestamp: -1 })
      .limit(limit);

    return activities;
  }
}

export default new SharingService();
