import mongoose from "mongoose";
import * as tagService from "@/services/tagService";
import Tag from "@/models/tagModel";
import ServiceError from "@/services/serviceError";

describe("Tag Service", () => {
  const userId = new mongoose.Types.ObjectId();

  beforeEach(async () => {
    await Tag.deleteMany({});
  });

  describe("createTag", () => {
    it("should create a tag with valid data", async () => {
      const tagData = { name: "Important", color: "#ef4444" as const };
      const tag = await tagService.createTag(userId, tagData);

      expect(tag.name).toBe("Important");
      expect(tag.color).toBe("#ef4444");
      expect(tag.userId.toString()).toBe(userId.toString());
    });

    it("should create a tag with default color", async () => {
      const tagData = { name: "Work" };
      const tag = await tagService.createTag(userId, tagData);

      expect(tag.name).toBe("Work");
      expect(tag.color).toBe("#3b82f6"); // default color
    });

    it("should throw error when creating duplicate tag", async () => {
      await tagService.createTag(userId, { name: "Important" });
      await expect(tagService.createTag(userId, { name: "Important" })).rejects.toThrow(ServiceError);
      await expect(tagService.createTag(userId, { name: "Important" })).rejects.toMatchObject({
        statusCode: 409,
      });
    });

    it("should allow same tag name for different users", async () => {
      const userId2 = new mongoose.Types.ObjectId();
      const tag1 = await tagService.createTag(userId, { name: "Work" });
      const tag2 = await tagService.createTag(userId2, { name: "Work" });

      expect(tag1.name).toBe("Work");
      expect(tag2.name).toBe("Work");
      expect(tag1.userId.toString()).not.toBe(tag2.userId.toString());
    });
  });

  describe("listTags", () => {
    it("should return empty array when no tags exist", async () => {
      const tags = await tagService.listTags(userId);
      expect(tags).toHaveLength(0);
    });

    it("should return all user tags sorted by name", async () => {
      await tagService.createTag(userId, { name: "Zebra" });
      await tagService.createTag(userId, { name: "Alpha" });
      await tagService.createTag(userId, { name: "Mike" });

      const tags = await tagService.listTags(userId);
      expect(tags).toHaveLength(3);
      expect(tags[0].name).toBe("Alpha");
      expect(tags[1].name).toBe("Mike");
      expect(tags[2].name).toBe("Zebra");
    });

    it("should only return tags for the specific user", async () => {
      const userId2 = new mongoose.Types.ObjectId();
      await tagService.createTag(userId, { name: "My Tag" });
      await tagService.createTag(userId2, { name: "Other Tag" });

      const tags = await tagService.listTags(userId);
      expect(tags).toHaveLength(1);
      expect(tags[0].name).toBe("My Tag");
    });
  });

  describe("getTagById", () => {
    it("should return tag when found", async () => {
      const created = await tagService.createTag(userId, { name: "Test" });
      const tag = await tagService.getTagById(created._id.toString(), userId);

      expect(tag.name).toBe("Test");
      expect(tag._id.toString()).toBe(created._id.toString());
    });

    it("should throw 404 when tag not found", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(tagService.getTagById(fakeId, userId)).rejects.toThrow(ServiceError);
      await expect(tagService.getTagById(fakeId, userId)).rejects.toMatchObject({
        statusCode: 404,
      });
    });

    it("should throw 400 for invalid tag ID", async () => {
      await expect(tagService.getTagById("invalid-id", userId)).rejects.toThrow(ServiceError);
      await expect(tagService.getTagById("invalid-id", userId)).rejects.toMatchObject({
        statusCode: 400,
      });
    });

    it("should throw 404 when tag belongs to different user", async () => {
      const userId2 = new mongoose.Types.ObjectId();
      const tag = await tagService.createTag(userId2, { name: "Other Tag" });

      await expect(tagService.getTagById(tag._id.toString(), userId)).rejects.toThrow(ServiceError);
      await expect(tagService.getTagById(tag._id.toString(), userId)).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe("updateTag", () => {
    it("should update tag name", async () => {
      const tag = await tagService.createTag(userId, { name: "Old Name" });
      const updated = await tagService.updateTag(tag._id.toString(), userId, { name: "New Name" });

      expect(updated.name).toBe("New Name");
    });

    it("should update tag color", async () => {
      const tag = await tagService.createTag(userId, { name: "Test" });
      const updated = await tagService.updateTag(tag._id.toString(), userId, { color: "#ec4899" });

      expect(updated.color).toBe("#ec4899");
    });

    it("should throw 409 when updating to existing tag name", async () => {
      await tagService.createTag(userId, { name: "Existing" });
      const tag = await tagService.createTag(userId, { name: "ToUpdate" });

      await expect(tagService.updateTag(tag._id.toString(), userId, { name: "Existing" })).rejects.toThrow(ServiceError);
      await expect(tagService.updateTag(tag._id.toString(), userId, { name: "Existing" })).rejects.toMatchObject({
        statusCode: 409,
      });
    });

    it("should allow updating tag to same name", async () => {
      const tag = await tagService.createTag(userId, { name: "Test" });
      const updated = await tagService.updateTag(tag._id.toString(), userId, { name: "Test", color: "#ec4899" });

      expect(updated.name).toBe("Test");
      expect(updated.color).toBe("#ec4899");
    });
  });

  describe("deleteTag", () => {
    it("should delete tag successfully", async () => {
      const tag = await tagService.createTag(userId, { name: "To Delete" });
      await tagService.deleteTag(tag._id.toString(), userId);

      const tags = await tagService.listTags(userId);
      expect(tags).toHaveLength(0);
    });

    it("should throw 404 when deleting non-existent tag", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(tagService.deleteTag(fakeId, userId)).rejects.toThrow(ServiceError);
      await expect(tagService.deleteTag(fakeId, userId)).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });
});
