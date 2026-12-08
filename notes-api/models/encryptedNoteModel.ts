import mongoose from "mongoose";

export const ENCRYPTION_ALGORITHMS = ["aes-256-gcm"] as const;
export type EncryptionAlgorithm = (typeof ENCRYPTION_ALGORITHMS)[number];

export interface IEncryptionMetadata {
  algorithm: EncryptionAlgorithm;
  iv: string; // Initialization vector (hex)
  salt: string; // Salt for key derivation (hex)
  authTag?: string; // Authentication tag for GCM mode (hex)
}

export interface IEncryptedNote {
  noteId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  encryptedContent: string; // Base64 encoded encrypted content
  encryptedTitle: string; // Base64 encoded encrypted title
  encryptionMetadata: IEncryptionMetadata;
  isPasswordProtected: boolean;
  passwordHash: string; // Argon2 hash
  passwordSalt: string; // Hex encoded salt
  hint?: string | null; // Optional password hint (not encrypted)
  createdAt?: Date;
  updatedAt?: Date;
}

const encryptionMetadataSchema = new mongoose.Schema<IEncryptionMetadata>(
  {
    algorithm: {
      type: String,
      enum: ENCRYPTION_ALGORITHMS,
      required: true,
      default: "aes-256-gcm",
    },
    iv: {
      type: String,
      required: true,
    },
    salt: {
      type: String,
      required: true,
    },
    authTag: {
      type: String,
      required: false,
    },
  },
  { _id: false }
);

const encryptedNoteSchema = new mongoose.Schema<IEncryptedNote>(
  {
    noteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Note",
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    encryptedContent: {
      type: String,
      required: true,
    },
    encryptedTitle: {
      type: String,
      required: true,
    },
    encryptionMetadata: {
      type: encryptionMetadataSchema,
      required: true,
    },
    isPasswordProtected: {
      type: Boolean,
      required: true,
      default: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // Don't include in queries by default
    },
    passwordSalt: {
      type: String,
      required: true,
      select: false,
    },
    hint: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Index for efficient queries
encryptedNoteSchema.index({ userId: 1, createdAt: -1 });

const EncryptedNote = mongoose.model<IEncryptedNote>("EncryptedNote", encryptedNoteSchema);
export default EncryptedNote;
