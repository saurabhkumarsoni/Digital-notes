import mongoose from "mongoose";

export interface IAttachment {
  filename: string; // UUID filename on disk
  originalName: string; // Original filename from user
  mimeType: string;
  size: number; // File size in bytes
  path: string; // Relative path from uploads directory
  noteId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  uploadedAt?: Date;
}

const attachmentSchema = new mongoose.Schema<IAttachment>(
  {
    filename: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    noteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Note",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: { createdAt: "uploadedAt", updatedAt: false } }
);

// Indexes
attachmentSchema.index({ noteId: 1, uploadedAt: -1 });
attachmentSchema.index({ userId: 1 });

const Attachment = mongoose.model<IAttachment>("Attachment", attachmentSchema);
export default Attachment;
