import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import sharingService from "../../services/sharingService";
import Note from "../../models/noteModel";
import User from "../../models/userModel";
import SharedNote from "../../models/sharedNoteModel";
import ActivityLog from "../../models/activityLogModel";
import Tag from "../../models/tagModel";

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Note.deleteMany({});
  await User.deleteMany({});
  await SharedNote.deleteMany({});
  await ActivityLog.deleteMany({});
  await Tag.deleteMany({});
});

describe("SharingService", () => {
  let owner: any;
  let sharedUser: any;
  let note: any;

  beforeEach(async () => {
    // Create owner user
    owner = await User.create({
      email: "owner@test.com",
      password: "password123",
      firstName: "Owner",
      lastName: "User",
      userId: "owner123",
    });

    // Create shared user
    sharedUser = await User.create({
      email: "shared@test.com",
      password: "password123",
      firstName: "Shared",
      lastName: "User",
      userId: "shared123",
    });

    // Create note
    note = await Note.create({
      name: "Test Note",
      content: "Test content for sharing",
      userId: owner._id,
      category: "Personal",
      priority: "Medium",
      color: "#fff1a8",
    });
  });

  describe("shareNote", () => {
    it("should share a note with another user", async () => {
      const result = await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "edit",
        sharedBy: owner._id.toString(),
      });

      expect(result).toBeDefined();
      expect(result.noteId.toString()).toBe(note._id.toString());
      expect(result.sharedWithUserId.toString()).toBe(sharedUser._id.toString());
      expect(result.permission).toBe("edit");
      expect(result.revokedAt).toBeNull();
    });

    it("should throw error if note not found", async () => {
      const fakeNoteId = new mongoose.Types.ObjectId().toString();

      await expect(
        sharingService.shareNote({
          noteId: fakeNoteId,
          ownerId: owner._id.toString(),
          sharedWithEmail: sharedUser.email,
          permission: "view",
          sharedBy: owner._id.toString(),
        })
      ).rejects.toThrow("Note not found");
    });

    it("should throw error if user not found", async () => {
      await expect(
        sharingService.shareNote({
          noteId: note._id.toString(),
          ownerId: owner._id.toString(),
          sharedWithEmail: "nonexistent@test.com",
          permission: "view",
          sharedBy: owner._id.toString(),
        })
      ).rejects.toThrow("User not found");
    });

    it("should throw error when sharing with yourself", async () => {
      await expect(
        sharingService.shareNote({
          noteId: note._id.toString(),
          ownerId: owner._id.toString(),
          sharedWithEmail: owner.email,
          permission: "view",
          sharedBy: owner._id.toString(),
        })
      ).rejects.toThrow("Cannot share note with yourself");
    });

    it("should throw error if note already shared", async () => {
      await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "view",
        sharedBy: owner._id.toString(),
      });

      await expect(
        sharingService.shareNote({
          noteId: note._id.toString(),
          ownerId: owner._id.toString(),
          sharedWithEmail: sharedUser.email,
          permission: "edit",
          sharedBy: owner._id.toString(),
        })
      ).rejects.toThrow("already shared");
    });

    it("should log activity when sharing", async () => {
      await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "view",
        sharedBy: owner._id.toString(),
      });

      const logs = await ActivityLog.find({ noteId: note._id, action: "shared" });
      expect(logs).toHaveLength(1);
      expect(logs[0].metadata?.permission).toBe("view");
    });
  });

  describe("getNoteShares", () => {
    it("should get all shares for a note", async () => {
      await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "edit",
        sharedBy: owner._id.toString(),
      });

      const shares = await sharingService.getNoteShares(note._id.toString(), owner._id.toString());

      expect(shares).toHaveLength(1);
      expect(shares[0].permission).toBe("edit");
    });

    it("should not include revoked shares", async () => {
      const share = await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "view",
        sharedBy: owner._id.toString(),
      });

      await sharingService.revokeShare(share._id.toString(), owner._id.toString());

      const shares = await sharingService.getNoteShares(note._id.toString(), owner._id.toString());
      expect(shares).toHaveLength(0);
    });
  });

  describe("getSharedWithMe", () => {
    it("should get notes shared with user", async () => {
      await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "view",
        sharedBy: owner._id.toString(),
      });

      const notes = await sharingService.getSharedWithMe(sharedUser._id.toString());

      expect(notes).toHaveLength(1);
      expect(notes[0].name).toBe("Test Note");
      expect(notes[0].shareInfo.permission).toBe("view");
    });

    it("should not include expired shares", async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "view",
        sharedBy: owner._id.toString(),
        expiresAt: yesterday,
      });

      const notes = await sharingService.getSharedWithMe(sharedUser._id.toString());
      expect(notes).toHaveLength(0);
    });
  });

  describe("updateShare", () => {
    it("should update share permission", async () => {
      const share = await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "view",
        sharedBy: owner._id.toString(),
      });

      const updated = await sharingService.updateShare(
        {
          shareId: share._id.toString(),
          permission: "edit",
        },
        owner._id.toString()
      );

      expect(updated.permission).toBe("edit");
    });

    it("should throw error if not owner", async () => {
      const share = await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "view",
        sharedBy: owner._id.toString(),
      });

      await expect(
        sharingService.updateShare(
          {
            shareId: share._id.toString(),
            permission: "edit",
          },
          sharedUser._id.toString()
        )
      ).rejects.toThrow("don't have permission");
    });
  });

  describe("revokeShare", () => {
    it("should revoke a share", async () => {
      const share = await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "view",
        sharedBy: owner._id.toString(),
      });

      await sharingService.revokeShare(share._id.toString(), owner._id.toString());

      const revokedShare = await SharedNote.findById(share._id);
      expect(revokedShare?.revokedAt).not.toBeNull();
    });
  });

  describe("checkPermission", () => {
    it("should return owner permission for note owner", async () => {
      const result = await sharingService.checkPermission(note._id.toString(), owner._id.toString());

      expect(result.hasAccess).toBe(true);
      expect(result.permission).toBe("owner");
    });

    it("should return share permission for shared user", async () => {
      await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "edit",
        sharedBy: owner._id.toString(),
      });

      const result = await sharingService.checkPermission(note._id.toString(), sharedUser._id.toString());

      expect(result.hasAccess).toBe(true);
      expect(result.permission).toBe("edit");
    });

    it("should return no access for unshared user", async () => {
      const otherUser = await User.create({
        email: "other@test.com",
        password: "password123",
        firstName: "Other",
        lastName: "User",
        userId: "other123",
      });

      const result = await sharingService.checkPermission(note._id.toString(), otherUser._id.toString());

      expect(result.hasAccess).toBe(false);
      expect(result.permission).toBeNull();
    });
  });

  describe("generatePublicLink", () => {
    it("should generate public link without password", async () => {
      const result = await sharingService.generatePublicLink({
        noteId: note._id.toString(),
        userId: owner._id.toString(),
      });

      expect(result.publicId).toBeDefined();
      expect(result.publicUrl).toContain(result.publicId);

      const updatedNote = await Note.findById(note._id);
      expect(updatedNote?.isPublic).toBe(true);
      expect(updatedNote?.publicId).toBe(result.publicId);
    });

    it("should generate public link with password", async () => {
      const result = await sharingService.generatePublicLink({
        noteId: note._id.toString(),
        userId: owner._id.toString(),
        password: "secret123",
      });

      expect(result.publicId).toBeDefined();

      const updatedNote = await Note.findById(note._id).select("+publicPassword");
      expect(updatedNote?.publicPassword).toBeDefined();
    });
  });

  describe("accessPublicNote", () => {
    it("should access public note without password", async () => {
      const { publicId } = await sharingService.generatePublicLink({
        noteId: note._id.toString(),
        userId: owner._id.toString(),
      });

      const result = await sharingService.accessPublicNote(publicId);

      expect(result.name).toBe("Test Note");
      expect(result.publicPassword).toBeUndefined();
    });

    it("should access public note with correct password", async () => {
      const { publicId } = await sharingService.generatePublicLink({
        noteId: note._id.toString(),
        userId: owner._id.toString(),
        password: "secret123",
      });

      const result = await sharingService.accessPublicNote(publicId, "secret123");
      expect(result.name).toBe("Test Note");
    });

    it("should reject access with incorrect password", async () => {
      const { publicId } = await sharingService.generatePublicLink({
        noteId: note._id.toString(),
        userId: owner._id.toString(),
        password: "secret123",
      });

      await expect(sharingService.accessPublicNote(publicId, "wrongpassword")).rejects.toThrow("Invalid password");
    });

    it("should require password when note is password-protected", async () => {
      const { publicId } = await sharingService.generatePublicLink({
        noteId: note._id.toString(),
        userId: owner._id.toString(),
        password: "secret123",
      });

      await expect(sharingService.accessPublicNote(publicId)).rejects.toThrow("Password required");
    });
  });

  describe("removePublicAccess", () => {
    it("should remove public access", async () => {
      await sharingService.generatePublicLink({
        noteId: note._id.toString(),
        userId: owner._id.toString(),
      });

      await sharingService.removePublicAccess(note._id.toString(), owner._id.toString());

      const updatedNote = await Note.findById(note._id);
      expect(updatedNote?.isPublic).toBe(false);
      expect(updatedNote?.publicId).toBeNull();
    });
  });

  describe("getNoteActivity", () => {
    it("should get activity log for note", async () => {
      await sharingService.shareNote({
        noteId: note._id.toString(),
        ownerId: owner._id.toString(),
        sharedWithEmail: sharedUser.email,
        permission: "view",
        sharedBy: owner._id.toString(),
      });

      const activities = await sharingService.getNoteActivity(note._id.toString(), owner._id.toString());

      expect(activities.length).toBeGreaterThan(0);
      expect(activities[0].action).toBe("shared");
    });

    it("should throw error if no permission", async () => {
      const otherUser = await User.create({
        email: "other@test.com",
        password: "password123",
        firstName: "Other",
        lastName: "User",
        userId: "other123",
      });

      await expect(
        sharingService.getNoteActivity(note._id.toString(), otherUser._id.toString())
      ).rejects.toThrow("don't have permission");
    });
  });
});
