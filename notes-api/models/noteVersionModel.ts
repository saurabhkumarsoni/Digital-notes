import mongoose from "mongoose";

export interface INoteVersion {
  noteId: mongoose.Types.ObjectId;
  content: string;
  contentType: string;
  name: string;
  versionNumber: number;
  createdBy: mongoose.Types.ObjectId;
  createdAt?: Date;
}

const noteVersionSchema = new mongoose.Schema<INoteVersion>(
  {
    noteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Note",
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    contentType: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    versionNumber: {
      type: Number,
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Index for efficient version retrieval
noteVersionSchema.index({ noteId: 1, versionNumber: -1 });
noteVersionSchema.index({ noteId: 1, createdAt: -1 });

const NoteVersion = mongoose.model<INoteVersion>("NoteVersion", noteVersionSchema);
export default NoteVersion;
