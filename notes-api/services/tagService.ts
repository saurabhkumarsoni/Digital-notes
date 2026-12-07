import mongoose from "mongoose";
import Tag from "@/models/tagModel";
import type { ITag, TagColor } from "@/models/tagModel";
import ServiceError from "@/services/serviceError";

type NewTag = Pick<ITag, "name"> & Partial<Pick<ITag, "color">>;
type EditableTag = Partial<Pick<ITag, "name" | "color">>;

export async function createTag(userId: mongoose.Types.ObjectId, body: NewTag) {
  try {
    const tag = await Tag.create({ ...body, userId });
    return tag;
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === 11000) {
      throw new ServiceError(409, "Tag already exists", { error: "A tag with this name already exists" });
    }
    throw error;
  }
}

export async function listTags(userId: mongoose.Types.ObjectId) {
  const tags = await Tag.find({ userId }).sort({ name: 1 });
  return tags;
}

export async function getTagById(tagId: string, userId: mongoose.Types.ObjectId) {
  return findTagForOwner(tagId, userId);
}

export async function updateTag(tagId: string, userId: mongoose.Types.ObjectId, body: EditableTag) {
  const tag = await findTagForOwner(tagId, userId);

  if (body.name && body.name !== tag.name) {
    // Check if new name conflicts with existing tag
    const existing = await Tag.findOne({ userId, name: body.name });
    if (existing) {
      throw new ServiceError(409, "Tag name already exists", { error: "A tag with this name already exists" });
    }
  }

  tag.set(body);
  await tag.save();
  return tag;
}

export async function deleteTag(tagId: string, userId: mongoose.Types.ObjectId): Promise<void> {
  const tag = await findTagForOwner(tagId, userId);
  await tag.deleteOne();
  // Note: Tags are removed from notes via post-delete hook or cascade logic
}

async function findTagForOwner(tagId: string, userId: mongoose.Types.ObjectId) {
  if (!mongoose.Types.ObjectId.isValid(tagId)) {
    throw new ServiceError(400, "Invalid tag ID", { error: "Invalid tag ID format" });
  }
  const tag = await Tag.findOne({ _id: tagId, userId });
  if (!tag) throw new ServiceError(404, "Tag not found", { error: "Tag not found" });
  return tag;
}
