import mongoose from "mongoose";

export interface ICollaborationSession extends mongoose.Document {
  noteId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  socketId: string;
  cursorPosition: number | null;
  selection: { start: number; end: number } | null;
  joinedAt: Date;
  lastActivityAt: Date;
}

const collaborationSessionSchema = new mongoose.Schema<ICollaborationSession>({
  noteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Note",
    required: true,
    index: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  socketId: {
    type: String,
    required: true,
    unique: true,
  },
  cursorPosition: {
    type: Number,
    default: null,
  },
  selection: {
    type: {
      start: Number,
      end: Number,
    },
    default: null,
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
  lastActivityAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient queries
collaborationSessionSchema.index({ noteId: 1, userId: 1 });
collaborationSessionSchema.index({ socketId: 1 });

// Auto-cleanup old sessions (after 1 hour of inactivity)
collaborationSessionSchema.index({ lastActivityAt: 1 }, { expireAfterSeconds: 3600 });

const CollaborationSession = mongoose.model<ICollaborationSession>(
  "CollaborationSession",
  collaborationSessionSchema
);
export default CollaborationSession;
