import mongoose from "mongoose";

export const EXPORT_FORMATS = ["pdf", "html", "markdown", "zip"] as const;
export const EXPORT_STATUSES = ["pending", "processing", "completed", "failed"] as const;

export type ExportFormat = (typeof EXPORT_FORMATS)[number];
export type ExportStatus = (typeof EXPORT_STATUSES)[number];

export interface IExportJob extends mongoose.Document {
  userId: mongoose.Types.ObjectId;
  noteIds: mongoose.Types.ObjectId[];
  format: ExportFormat;
  status: ExportStatus;
  downloadUrl: string | null;
  filePath: string | null;
  error: string | null;
  createdAt?: Date;
  completedAt: Date | null;
  expiresAt: Date;
}

const exportJobSchema = new mongoose.Schema<IExportJob>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    noteIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Note",
      required: true,
    },
    format: {
      type: String,
      enum: EXPORT_FORMATS,
      required: true,
    },
    status: {
      type: String,
      enum: EXPORT_STATUSES,
      default: "pending",
      index: true,
    },
    downloadUrl: {
      type: String,
      default: null,
    },
    filePath: {
      type: String,
      default: null,
    },
    error: {
      type: String,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Index for cleanup of expired exports
exportJobSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index for user queries
exportJobSchema.index({ userId: 1, createdAt: -1 });

const ExportJob = mongoose.model<IExportJob>("ExportJob", exportJobSchema);
export default ExportJob;
