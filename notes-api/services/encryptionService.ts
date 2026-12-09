import crypto from "crypto";
import argon2 from "argon2";
import mongoose from "mongoose";
import EncryptedNote, { IEncryptedNote, IEncryptionMetadata } from "../models/encryptedNoteModel";
import Note from "../models/noteModel";
import ActivityLog from "../models/activityLogModel";

const ENCRYPTION_ALGORITHM = "aes-256-gcm";
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits
const SALT_LENGTH = 32; // 256 bits
const AUTH_TAG_LENGTH = 16; // 128 bits

export interface EncryptNoteInput {
  noteId: string;
  userId: string | mongoose.Types.ObjectId;
  password: string;
  hint?: string | null;
}

export interface DecryptNoteInput {
  noteId: string;
  userId: string | mongoose.Types.ObjectId;
  password: string;
}

export interface ChangePasswordInput {
  noteId: string;
  userId: string | mongoose.Types.ObjectId;
  oldPassword: string;
  newPassword: string;
}

export class EncryptionService {
  /**
   * Derive encryption key from password using Argon2
   */
  private async deriveKey(password: string, salt: Buffer): Promise<Buffer> {
    const hash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536, // 64 MB
      timeCost: 3,
      parallelism: 4,
      hashLength: KEY_LENGTH,
      salt,
      raw: true, // Return raw buffer instead of encoded string
    });
    return hash as Buffer;
  }

  /**
   * Hash password for storage using Argon2
   */
  private async hashPassword(password: string, salt: Buffer): Promise<string> {
    const hash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
      salt,
    });
    return hash;
  }

  /**
   * Verify password against stored hash
   */
  private async verifyPassword(hash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  /**
   * Encrypt text using AES-256-GCM
   */
  private encryptText(text: string, key: Buffer, iv: Buffer): { encrypted: string; authTag: string } {
    const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);

    let encrypted = cipher.update(text, "utf8", "base64");
    encrypted += cipher.final("base64");

    const authTag = cipher.getAuthTag();

    return {
      encrypted,
      authTag: authTag.toString("hex"),
    };
  }

  /**
   * Decrypt text using AES-256-GCM
   */
  private decryptText(encryptedText: string, key: Buffer, iv: Buffer, authTag: Buffer): string {
    const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedText, "base64", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  }

  /**
   * Encrypt a note
   */
  async encryptNote(input: EncryptNoteInput): Promise<IEncryptedNote> {
    const { noteId, userId, password, hint } = input;

    // Verify note exists and user owns it
    const note = await Note.findOne({ _id: noteId, userId });
    if (!note) {
      throw new Error("Note not found or you don't have permission");
    }

    // Check if already encrypted
    const existingEncryption = await EncryptedNote.findOne({ noteId });
    if (existingEncryption) {
      throw new Error("Note is already encrypted");
    }

    // Generate random salt and IV
    const keySalt = crypto.randomBytes(SALT_LENGTH);
    const passwordSalt = crypto.randomBytes(SALT_LENGTH);
    const iv = crypto.randomBytes(IV_LENGTH);

    // Derive encryption key from password
    const encryptionKey = await this.deriveKey(password, keySalt);

    // Hash password for verification
    const passwordHash = await this.hashPassword(password, passwordSalt);

    // Encrypt note title and content
    const encryptedTitleResult = this.encryptText(note.name, encryptionKey, iv);
    const encryptedContentResult = this.encryptText(note.content, encryptionKey, iv);

    // Create encryption metadata
    const encryptionMetadata: IEncryptionMetadata = {
      algorithm: ENCRYPTION_ALGORITHM,
      iv: iv.toString("hex"),
      salt: keySalt.toString("hex"),
      authTag: encryptedContentResult.authTag, // Use content's auth tag
    };

    // Save encrypted note
    const encryptedNote = await EncryptedNote.create({
      noteId,
      userId,
      encryptedTitle: encryptedTitleResult.encrypted,
      encryptedContent: encryptedContentResult.encrypted,
      encryptionMetadata,
      isPasswordProtected: true,
      passwordHash,
      passwordSalt: passwordSalt.toString("hex"),
      hint: hint || null,
    });

    // Update original note to mark as encrypted
    note.name = "[🔒 Encrypted Note]";
    note.content = "This note is encrypted. Use your password to decrypt it.";
    await note.save();

    // Log activity
    await ActivityLog.create({
      noteId,
      userId,
      action: "edited",
      metadata: {
        type: "note_encrypted",
      },
    });

    return encryptedNote;
  }

  /**
   * Decrypt a note
   */
  async decryptNote(input: DecryptNoteInput): Promise<{ title: string; content: string }> {
    const { noteId, userId, password } = input;

    // Get encrypted note with password hash
    const encryptedNote = await EncryptedNote.findOne({ noteId, userId }).select("+passwordHash +passwordSalt");

    if (!encryptedNote) {
      throw new Error("Encrypted note not found");
    }

    // Verify password
    const isPasswordValid = await this.verifyPassword(encryptedNote.passwordHash, password);
    if (!isPasswordValid) {
      throw new Error("Invalid password");
    }

    // Parse encryption metadata
    const iv = Buffer.from(encryptedNote.encryptionMetadata.iv, "hex");
    const keySalt = Buffer.from(encryptedNote.encryptionMetadata.salt, "hex");
    const authTag = Buffer.from(encryptedNote.encryptionMetadata.authTag || "", "hex");

    // Derive decryption key
    const decryptionKey = await this.deriveKey(password, keySalt);

    try {
      // Decrypt title and content
      const title = this.decryptText(encryptedNote.encryptedTitle, decryptionKey, iv, authTag);
      const content = this.decryptText(encryptedNote.encryptedContent, decryptionKey, iv, authTag);

      // Log activity
      await ActivityLog.create({
        noteId,
        userId,
        action: "viewed",
        metadata: {
          type: "note_decrypted",
        },
      });

      return { title, content };
    } catch (error) {
      throw new Error("Decryption failed. The note may be corrupted.");
    }
  }

  /**
   * Check if note is encrypted
   */
  async isNoteEncrypted(noteId: string, userId: string | mongoose.Types.ObjectId): Promise<boolean> {
    const encryptedNote = await EncryptedNote.findOne({ noteId, userId });
    return !!encryptedNote;
  }

  /**
   * Get encryption info (without decrypting)
   */
  async getEncryptionInfo(noteId: string, userId: string | mongoose.Types.ObjectId): Promise<{
    isEncrypted: boolean;
    hint: string | null;
    encryptedAt: Date | null;
  }> {
    const encryptedNote = await EncryptedNote.findOne({ noteId, userId });

    if (!encryptedNote) {
      return {
        isEncrypted: false,
        hint: null,
        encryptedAt: null,
      };
    }

    return {
      isEncrypted: true,
      hint: encryptedNote.hint || null,
      encryptedAt: encryptedNote.createdAt || null,
    };
  }

  /**
   * Change note password
   */
  async changePassword(input: ChangePasswordInput): Promise<void> {
    const { noteId, userId, oldPassword, newPassword } = input;

    // Get encrypted note
    const encryptedNote = await EncryptedNote.findOne({ noteId, userId }).select("+passwordHash +passwordSalt");

    if (!encryptedNote) {
      throw new Error("Encrypted note not found");
    }

    // Verify old password
    const isOldPasswordValid = await this.verifyPassword(encryptedNote.passwordHash, oldPassword);
    if (!isOldPasswordValid) {
      throw new Error("Invalid old password");
    }

    // Decrypt with old password
    const { title, content } = await this.decryptNote({ noteId, userId, password: oldPassword });

    // Generate new salt and IV
    const newKeySalt = crypto.randomBytes(SALT_LENGTH);
    const newPasswordSalt = crypto.randomBytes(SALT_LENGTH);
    const newIv = crypto.randomBytes(IV_LENGTH);

    // Derive new encryption key
    const newEncryptionKey = await this.deriveKey(newPassword, newKeySalt);

    // Hash new password
    const newPasswordHash = await this.hashPassword(newPassword, newPasswordSalt);

    // Re-encrypt with new password
    const encryptedTitleResult = this.encryptText(title, newEncryptionKey, newIv);
    const encryptedContentResult = this.encryptText(content, newEncryptionKey, newIv);

    // Update encrypted note
    encryptedNote.encryptedTitle = encryptedTitleResult.encrypted;
    encryptedNote.encryptedContent = encryptedContentResult.encrypted;
    encryptedNote.encryptionMetadata = {
      algorithm: ENCRYPTION_ALGORITHM,
      iv: newIv.toString("hex"),
      salt: newKeySalt.toString("hex"),
      authTag: encryptedContentResult.authTag,
    };
    encryptedNote.passwordHash = newPasswordHash;
    encryptedNote.passwordSalt = newPasswordSalt.toString("hex");

    await encryptedNote.save();

    // Log activity
    await ActivityLog.create({
      noteId,
      userId,
      action: "edited",
      metadata: {
        type: "password_changed",
      },
    });
  }

  /**
   * Permanently decrypt a note (remove encryption)
   */
  async permanentlyDecrypt(noteId: string, userId: string | mongoose.Types.ObjectId, password: string): Promise<void> {
    // Decrypt note
    const { title, content } = await this.decryptNote({ noteId, userId, password });

    // Update original note
    const note = await Note.findOne({ _id: noteId, userId });
    if (!note) {
      throw new Error("Note not found");
    }

    note.name = title;
    note.content = content;
    await note.save();

    // Delete encrypted note record
    await EncryptedNote.deleteOne({ noteId, userId });

    // Log activity
    await ActivityLog.create({
      noteId,
      userId,
      action: "edited",
      metadata: {
        type: "encryption_removed",
      },
    });
  }

  /**
   * Get all encrypted notes for a user
   */
  async getUserEncryptedNotes(userId: string | mongoose.Types.ObjectId): Promise<any[]> {
    const encryptedNotes = await EncryptedNote.find({ userId })
      .populate("noteId", "createdAt updatedAt category color isPinned")
      .sort({ createdAt: -1 });

    return encryptedNotes.map((enc) => ({
      noteId: enc.noteId,
      encryptedTitle: enc.encryptedTitle.substring(0, 20) + "...", // Preview
      hint: enc.hint,
      encryptedAt: enc.createdAt,
      updatedAt: enc.updatedAt,
    }));
  }
}

export default new EncryptionService();
