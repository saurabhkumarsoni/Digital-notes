import mongoose from "mongoose";
import * as folderService from "@/services/folderService";
import Folder from "@/models/folderModel";
import Note from "@/models/noteModel";
import ServiceError from "@/services/serviceError";

describe("Folder Service", () => {
  const userId = new mongoose.Types.ObjectId();

  beforeEach(async () => {
    await Folder.deleteMany({});
    await Note.deleteMany({});
  });

  describe("createFolder", () => {
    it("should create a folder with valid data", async () => {
      const folderData = { name: "Work" };
      const folder = await folderService.createFolder(userId, folderData);

      expect(folder.name).toBe("Work");
      expect(folder.userId.toString()).toBe(userId.toString());
      expect(folder.parentId).toBeNull();
    });

    it("should create a nested folder", async () => {
      const parent = await folderService.createFolder(userId, { name: "Projects" });
      const child = await folderService.createFolder(userId, { name: "Client A", parentId: parent._id });

      expect(child.name).toBe("Client A");
      expect(child.parentId?.toString()).toBe(parent._id.toString());
    });

    it("should throw error for duplicate folder name in same location", async () => {
      await folderService.createFolder(userId, { name: "Work" });
      await expect(folderService.createFolder(userId, { name: "Work" })).rejects.toThrow(ServiceError);
      await expect(folderService.createFolder(userId, { name: "Work" })).rejects.toMatchObject({
        statusCode: 409,
      });
    });

    it("should allow same folder name in different locations", async () => {
      const parent1 = await folderService.createFolder(userId, { name: "Projects" });
      const parent2 = await folderService.createFolder(userId, { name: "Archive" });

      const folder1 = await folderService.createFolder(userId, { name: "Client A", parentId: parent1._id });
      const folder2 = await folderService.createFolder(userId, { name: "Client A", parentId: parent2._id });

      expect(folder1.name).toBe("Client A");
      expect(folder2.name).toBe("Client A");
      expect(folder1.parentId?.toString()).not.toBe(folder2.parentId?.toString());
    });

    it("should throw error for non-existent parent", async () => {
      const fakeParentId = new mongoose.Types.ObjectId();
      await expect(folderService.createFolder(userId, { name: "Child", parentId: fakeParentId })).rejects.toThrow(
        ServiceError
      );
      await expect(folderService.createFolder(userId, { name: "Child", parentId: fakeParentId })).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe("listFolders", () => {
    it("should return empty array when no folders exist", async () => {
      const folders = await folderService.listFolders(userId);
      expect(folders).toHaveLength(0);
    });

    it("should return flat list of folders", async () => {
      await folderService.createFolder(userId, { name: "Work" });
      await folderService.createFolder(userId, { name: "Personal" });

      const folders = await folderService.listFolders(userId);
      expect(folders).toHaveLength(2);
    });

    it("should return hierarchical folder tree", async () => {
      const parent = await folderService.createFolder(userId, { name: "Projects" });
      await folderService.createFolder(userId, { name: "Client A", parentId: parent._id });
      await folderService.createFolder(userId, { name: "Client B", parentId: parent._id });

      const folders = await folderService.listFolders(userId);
      expect(folders).toHaveLength(1); // Only root folder
      expect((folders[0] as { name: string; children: unknown[] }).name).toBe("Projects");
      expect((folders[0] as { name: string; children: unknown[] }).children).toHaveLength(2);
    });
  });

  describe("getFolderById", () => {
    it("should return folder when found", async () => {
      const created = await folderService.createFolder(userId, { name: "Work" });
      const folder = await folderService.getFolderById(created._id.toString(), userId);

      expect(folder.name).toBe("Work");
      expect(folder._id.toString()).toBe(created._id.toString());
    });

    it("should throw 404 when folder not found", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(folderService.getFolderById(fakeId, userId)).rejects.toThrow(ServiceError);
      await expect(folderService.getFolderById(fakeId, userId)).rejects.toMatchObject({
        statusCode: 404,
      });
    });

    it("should throw 400 for invalid folder ID", async () => {
      await expect(folderService.getFolderById("invalid-id", userId)).rejects.toThrow(ServiceError);
      await expect(folderService.getFolderById("invalid-id", userId)).rejects.toMatchObject({
        statusCode: 400,
      });
    });
  });

  describe("updateFolder", () => {
    it("should update folder name", async () => {
      const folder = await folderService.createFolder(userId, { name: "Old Name" });
      const updated = await folderService.updateFolder(folder._id.toString(), userId, { name: "New Name" });

      expect(updated.name).toBe("New Name");
    });

    it("should move folder to different parent", async () => {
      const parent1 = await folderService.createFolder(userId, { name: "Parent 1" });
      const parent2 = await folderService.createFolder(userId, { name: "Parent 2" });
      const child = await folderService.createFolder(userId, { name: "Child", parentId: parent1._id });

      const updated = await folderService.updateFolder(child._id.toString(), userId, { parentId: parent2._id });
      expect(updated.parentId?.toString()).toBe(parent2._id.toString());
    });

    it("should throw error when folder is set as its own parent", async () => {
      const folder = await folderService.createFolder(userId, { name: "Folder" });

      await expect(
        folderService.updateFolder(folder._id.toString(), userId, { parentId: folder._id })
      ).rejects.toThrow(ServiceError);
      await expect(
        folderService.updateFolder(folder._id.toString(), userId, { parentId: folder._id })
      ).rejects.toMatchObject({
        statusCode: 400,
      });
    });

    it("should throw error when creating circular reference", async () => {
      const grandparent = await folderService.createFolder(userId, { name: "Grandparent" });
      const parent = await folderService.createFolder(userId, { name: "Parent", parentId: grandparent._id });
      const child = await folderService.createFolder(userId, { name: "Child", parentId: parent._id });

      // Try to move grandparent under child (circular)
      await expect(
        folderService.updateFolder(grandparent._id.toString(), userId, { parentId: child._id })
      ).rejects.toThrow(ServiceError);
      await expect(
        folderService.updateFolder(grandparent._id.toString(), userId, { parentId: child._id })
      ).rejects.toMatchObject({
        statusCode: 400,
      });
    });

    it("should throw 409 when updating to existing folder name", async () => {
      await folderService.createFolder(userId, { name: "Existing" });
      const folder = await folderService.createFolder(userId, { name: "ToUpdate" });

      await expect(folderService.updateFolder(folder._id.toString(), userId, { name: "Existing" })).rejects.toThrow(
        ServiceError
      );
      await expect(folderService.updateFolder(folder._id.toString(), userId, { name: "Existing" })).rejects.toMatchObject({
        statusCode: 409,
      });
    });
  });

  describe("deleteFolder", () => {
    it("should delete folder successfully", async () => {
      const folder = await folderService.createFolder(userId, { name: "To Delete" });
      await folderService.deleteFolder(folder._id.toString(), userId);

      const folders = await folderService.listFolders(userId);
      expect(folders).toHaveLength(0);
    });

    it("should move notes to root when deleting folder", async () => {
      const folder = await folderService.createFolder(userId, { name: "Work" });
      const note = await Note.create({
        name: "Test Note",
        content: "Test content for note",
        userId,
        folderId: folder._id,
      });

      await folderService.deleteFolder(folder._id.toString(), userId);

      const updatedNote = await Note.findById(note._id);
      expect(updatedNote?.folderId).toBeNull();
    });

    it("should move child folders to root when deleting parent", async () => {
      const parent = await folderService.createFolder(userId, { name: "Parent" });
      const child = await folderService.createFolder(userId, { name: "Child", parentId: parent._id });

      await folderService.deleteFolder(parent._id.toString(), userId);

      const updatedChild = await Folder.findById(child._id);
      expect(updatedChild?.parentId).toBeNull();
    });
  });
});
