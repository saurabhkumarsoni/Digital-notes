import mongoose from "mongoose";

export const SHARE_PERMISSIONS = ["view", "comment", "edit", "admin"] as const;
export type SharePermission = (typeof SHARE_PERMISSIONS)[number];

export interface ISharedNote extends mongoose.Document {
  noteId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  sharedWithUserId: mongoose.Types.ObjectId;
  permission: SharePermission;
  sharedAt: Date;
  sharedBy: mongoose.Types.ObjectId;
  expiresAt: Date | null;
  revokedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const sharedNoteSchema = new mongoose.Schema<ISharedNote>(
  {
    noteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Note",
      required: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sharedWithUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    permission: {
      type: String,
      enum: SHARE_PERMISSIONS,
      required: true,
      default: "view",
    },
    sharedAt: {
      type: Date,
      default: Date.now,
    },
    sharedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Compound index for efficient queries
sharedNoteSchema.index({ noteId: 1, sharedWithUserId: 1 }, { unique: true });
sharedNoteSchema.index({ sharedWithUserId: 1, revokedAt: 1 });
sharedNoteSchema.index({ noteId: 1, revokedAt: 1 });

const SharedNote = mongoose.model<ISharedNote>("SharedNote", sharedNoteSchema);
export default SharedNote;
