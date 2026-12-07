import request from "supertest";
import app from "@/app";
import { registerUser } from "@/services/authService";
import "../setup";

describe("Notes API Integration Tests", () => {
  let authToken: string;
  let noteId: string;

  beforeAll(async () => {
    authToken = await registerUser({
      email: "notestest@example.com",
      password: "password123",
      firstName: "Notes",
      lastName: "Test",
      userId: "notestest",
    });
  });

  describe("POST /api/notes", () => {
    it("should create a note when authenticated", async () => {
      const response = await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Test Note",
          content: "This is test content",
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty("_id");
      expect(response.body.name).toBe("Test Note");
      expect(response.body.content).toBe("This is test content");

      noteId = response.body._id;
    });

    it("should return 401 when not authenticated", async () => {
      const response = await request(app).post("/api/notes").send({
        name: "Test Note",
        content: "This is test content",
      });

      expect(response.status).toBe(401);
    });

    it("should return 400 for invalid data", async () => {
      const response = await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "ab",
          content: "short",
        });

      expect(response.status).toBe(400);
    });
  });

  describe("GET /api/notes", () => {
    beforeAll(async () => {
      await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Pinned Note",
          content: "This is pinned",
          isPinned: true,
        });
    });

    it("should list notes when authenticated", async () => {
      const response = await request(app).get("/api/notes").set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("notes");
      expect(response.body).toHaveProperty("total");
      expect(response.body).toHaveProperty("page");
      expect(Array.isArray(response.body.notes)).toBe(true);
      expect(response.body.notes.length).toBeGreaterThan(0);
    });

    it("should filter pinned notes", async () => {
      const response = await request(app).get("/api/notes?view=pinned").set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.notes.every((note: { isPinned: boolean }) => note.isPinned)).toBe(true);
    });

    it("should return 401 when not authenticated", async () => {
      const response = await request(app).get("/api/notes");

      expect(response.status).toBe(401);
    });
  });

  describe("GET /api/notes/:id", () => {
    it("should get a note by id when authenticated", async () => {
      const response = await request(app).get(`/api/notes/${noteId}`).set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body._id).toBe(noteId);
      expect(response.body.name).toBe("Test Note");
    });

    it("should return 404 for non-existent note", async () => {
      const fakeId = "507f1f77bcf86cd799439011";
      const response = await request(app).get(`/api/notes/${fakeId}`).set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });

    it("should return 401 when not authenticated", async () => {
      const response = await request(app).get(`/api/notes/${noteId}`);

      expect(response.status).toBe(401);
    });
  });

  describe("PUT /api/notes/:id", () => {
    it("should update a note when authenticated", async () => {
      const response = await request(app)
        .put(`/api/notes/${noteId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Updated Note",
          isPinned: true,
        });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe("Updated Note");
      expect(response.body.isPinned).toBe(true);
    });

    it("should return 404 for non-existent note", async () => {
      const fakeId = "507f1f77bcf86cd799439011";
      const response = await request(app)
        .put(`/api/notes/${fakeId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Updated",
        });

      expect(response.status).toBe(404);
    });

    it("should return 401 when not authenticated", async () => {
      const response = await request(app).put(`/api/notes/${noteId}`).send({
        name: "Updated",
      });

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /api/notes/:id", () => {
    it("should delete a note when authenticated", async () => {
      const response = await request(app).delete(`/api/notes/${noteId}`).set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
    });

    it("should return 404 for non-existent note", async () => {
      const fakeId = "507f1f77bcf86cd799439011";
      const response = await request(app).delete(`/api/notes/${fakeId}`).set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });

    it("should return 401 when not authenticated", async () => {
      const response = await request(app).delete(`/api/notes/${noteId}`);

      expect(response.status).toBe(401);
    });
  });
});
