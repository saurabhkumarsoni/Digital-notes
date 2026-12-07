import mongoose from "mongoose";

export interface IFolder {
  name: string;
  parentId: mongoose.Types.ObjectId | null;
  userId: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const folderSchema = new mongoose.Schema<IFolder>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 50,
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Folder",
      default: null,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Ensure unique folder names per user and parent
folderSchema.index({ userId: 1, parentId: 1, name: 1 }, { unique: true });
folderSchema.index({ userId: 1, createdAt: -1 });

const Folder = mongoose.model<IFolder>("Folder", folderSchema);
export default Folder;
