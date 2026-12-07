import mongoose from "mongoose";

export const TAG_COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#f59e0b", // amber
  "#84cc16", // lime
  "#10b981", // emerald
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#6b7280", // gray
] as const;

export type TagColor = (typeof TAG_COLORS)[number];

export interface ITag {
  name: string;
  color: TagColor;
  userId: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const tagSchema = new mongoose.Schema<ITag>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 30,
    },
    color: {
      type: String,
      enum: TAG_COLORS,
      default: "#3b82f6",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Ensure unique tag names per user
tagSchema.index({ userId: 1, name: 1 }, { unique: true });
tagSchema.index({ userId: 1, createdAt: -1 });

const Tag = mongoose.model<ITag>("Tag", tagSchema);
export default Tag;
