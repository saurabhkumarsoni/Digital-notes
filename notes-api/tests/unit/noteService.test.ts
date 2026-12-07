import mongoose from "mongoose";
import { createNote, listNotes, getNoteById, updateNote, deleteNote } from "@/services/noteService";
import Note from "@/models/noteModel";
import ServiceError from "@/services/serviceError";
import "../setup";

describe("NoteService", () => {
  let testUserId: mongoose.Types.ObjectId;

  beforeEach(() => {
    testUserId = new mongoose.Types.ObjectId();
  });

  describe("createNote", () => {
    it("should create a note with valid data", async () => {
      const noteData = {
        name: "Test Note",
        content: "This is test content",
      };

      const note = await createNote(testUserId, noteData);

      expect(note).toBeDefined();
      expect(note.name).toBe(noteData.name);
      expect(note.content).toBe(noteData.content);
      expect(note.userId.toString()).toBe(testUserId.toString());
      expect(note.category).toBe("Personal");
      expect(note.priority).toBe("Medium");
      expect(note.isPinned).toBe(false);
      expect(note.isImportant).toBe(false);
      expect(note.isArchived).toBe(false);
    });

    it("should create a note with custom fields", async () => {
      const noteData = {
        name: "Work Note",
        content: "Important work task",
        category: "Work" as const,
        priority: "High" as const,
        isPinned: true,
        isImportant: true,
        color: "#d3f1df" as const,
      };

      const note = await createNote(testUserId, noteData);

      expect(note.category).toBe("Work");
      expect(note.priority).toBe("High");
      expect(note.isPinned).toBe(true);
      expect(note.isImportant).toBe(true);
      expect(note.color).toBe("#d3f1df");
    });

    it("should reject note with short title", async () => {
      const noteData = {
        name: "ab",
        content: "Valid content",
      };

      await expect(createNote(testUserId, noteData)).rejects.toThrow();
    });

    it("should reject note with short content", async () => {
      const noteData = {
        name: "Valid Title",
        content: "short",
      };

      await expect(createNote(testUserId, noteData)).rejects.toThrow();
    });
  });

  describe("listNotes", () => {
    beforeEach(async () => {
      await Note.create([
        { name: "Note 1", content: "Content 1", userId: testUserId, isPinned: true },
        { name: "Note 2", content: "Content 2", userId: testUserId, isImportant: true },
        { name: "Note 3", content: "Content 3", userId: testUserId, isArchived: true },
        { name: "Note 4", content: "Content 4", userId: testUserId },
      ]);
    });

    it("should list all non-archived notes", async () => {
      const result = await listNotes({
        userId: testUserId,
        searchTerm: "",
        view: "all",
        page: 1,
        limit: 10,
        sortBy: "createdAt",
        sortOrder: -1,
      });

      expect(result.notes).toHaveLength(3);
      expect(result.total).toBe(3);
      expect(result.page).toBe(1);
    });

    it("should filter pinned notes", async () => {
      const result = await listNotes({
        userId: testUserId,
        searchTerm: "",
        view: "pinned",
        page: 1,
        limit: 10,
        sortBy: "createdAt",
        sortOrder: -1,
      });

      expect(result.notes).toHaveLength(1);
      expect(result.notes[0].isPinned).toBe(true);
    });

    it("should filter important notes", async () => {
      const result = await listNotes({
        userId: testUserId,
        searchTerm: "",
        view: "important",
        page: 1,
        limit: 10,
        sortBy: "createdAt",
        sortOrder: -1,
      });

      expect(result.notes).toHaveLength(1);
      expect(result.notes[0].isImportant).toBe(true);
    });

    it("should filter archived notes", async () => {
      const result = await listNotes({
        userId: testUserId,
        searchTerm: "",
        view: "archived",
        page: 1,
        limit: 10,
        sortBy: "createdAt",
        sortOrder: -1,
      });

      expect(result.notes).toHaveLength(1);
      expect(result.notes[0].isArchived).toBe(true);
    });

    it("should search notes by title", async () => {
      const result = await listNotes({
        userId: testUserId,
        searchTerm: "Note 1",
        view: "all",
        page: 1,
        limit: 10,
        sortBy: "createdAt",
        sortOrder: -1,
      });

      expect(result.notes).toHaveLength(1);
      expect(result.notes[0].name).toBe("Note 1");
    });

    it("should paginate results", async () => {
      const result = await listNotes({
        userId: testUserId,
        searchTerm: "",
        view: "all",
        page: 1,
        limit: 2,
        sortBy: "createdAt",
        sortOrder: -1,
      });

      expect(result.notes).toHaveLength(2);
      expect(result.totalPages).toBe(2);
    });
  });

  describe("getNoteById", () => {
    it("should get note by id", async () => {
      const created = await Note.create({
        name: "Test Note",
        content: "Test content",
        userId: testUserId,
      });

      const note = await getNoteById(created._id.toString(), testUserId);

      expect(note).toBeDefined();
      expect(note.name).toBe("Test Note");
    });

    it("should throw error if note not found", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      await expect(getNoteById(fakeId, testUserId)).rejects.toThrow(ServiceError);
      await expect(getNoteById(fakeId, testUserId)).rejects.toThrow("Note not found");
    });

    it("should not return other user's notes", async () => {
      const otherUserId = new mongoose.Types.ObjectId();
      const created = await Note.create({
        name: "Other User Note",
        content: "Test content",
        userId: otherUserId,
      });

      await expect(getNoteById(created._id.toString(), testUserId)).rejects.toThrow(ServiceError);
    });
  });

  describe("updateNote", () => {
    it("should update note fields", async () => {
      const created = await Note.create({
        name: "Original Title",
        content: "Original content",
        userId: testUserId,
      });

      const updated = await updateNote(created._id.toString(), testUserId, {
        name: "Updated Title",
        isPinned: true,
      });

      expect(updated.name).toBe("Updated Title");
      expect(updated.isPinned).toBe(true);
      expect(updated.content).toBe("Original content");
    });

    it("should throw error if note not found", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      await expect(updateNote(fakeId, testUserId, { name: "Updated" })).rejects.toThrow(ServiceError);
    });
  });

  describe("deleteNote", () => {
    it("should delete note", async () => {
      const created = await Note.create({
        name: "To Delete",
        content: "Delete me",
        userId: testUserId,
      });

      await deleteNote(created._id.toString(), testUserId);

      const found = await Note.findById(created._id);
      expect(found).toBeNull();
    });

    it("should throw error if note not found", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      await expect(deleteNote(fakeId, testUserId)).rejects.toThrow(ServiceError);
    });

    it("should not delete other user's notes", async () => {
      const otherUserId = new mongoose.Types.ObjectId();
      const created = await Note.create({
        name: "Other User Note",
        content: "Test content",
        userId: otherUserId,
      });

      await expect(deleteNote(created._id.toString(), testUserId)).rejects.toThrow(ServiceError);
    });
  });
});
