import request from "supertest";
import app from "@/app";
import { registerUser } from "@/services/authService";
import Tag from "@/models/tagModel";
import User from "@/models/userModel";
import "../setup";

describe("Tag API Integration Tests", () => {
  let authToken: string;

  beforeEach(async () => {
    // Create fresh user for each test to avoid token invalidation
    authToken = await registerUser({
      email: `tagtest-${Date.now()}@example.com`,
      password: "password123",
      firstName: "Tag",
      lastName: "Tester",
      userId: `tagtester-${Date.now()}`,
    });
  });

  describe("POST /api/tags", () => {
    it("should create a new tag", async () => {
      const res = await request(app)
        .post("/api/tags")
        .set("Authorization", `Bearer ${authToken}`)
        .send({ name: "Important", color: "#ef4444" });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe("Important");
      expect(res.body.data.color).toBe("#ef4444");
    });

    it("should create tag with default color", async () => {
      const res = await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "Work" });

      expect(res.status).toBe(201);
      expect(res.body.data.color).toBe("#3b82f6");
    });

    it("should return 409 for duplicate tag name", async () => {
      await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "Important" });

      const res = await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "Important" });

      expect(res.status).toBe(409);
    });

    it("should return 400 for invalid tag data", async () => {
      const res = await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "" });

      expect(res.status).toBe(400);
    });

    it("should return 401 without auth token", async () => {
      const res = await request(app).post("/api/tags").send({ name: "Test" });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/tags", () => {
    beforeEach(async () => {
      await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "Work" });
      await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "Personal" });
      await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "Ideas" });
    });

    it("should list all user tags", async () => {
      const res = await request(app).get("/api/tags").set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(3);
    });

    it("should return tags sorted alphabetically", async () => {
      const res = await request(app).get("/api/tags").set("Authorization", `Bearer ${authToken}`);

      expect(res.body.data[0].name).toBe("Ideas");
      expect(res.body.data[1].name).toBe("Personal");
      expect(res.body.data[2].name).toBe("Work");
    });

    it("should return 401 without auth token", async () => {
      const res = await request(app).get("/api/tags");
      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/tags/:id", () => {
    let tagId: string;

    beforeEach(async () => {
      const res = await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "Test Tag" });
      tagId = res.body.data._id;
    });

    it("should get tag by ID", async () => {
      const res = await request(app).get(`/api/tags/${tagId}`).set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe("Test Tag");
    });

    it("should return 404 for non-existent tag", async () => {
      const res = await request(app).get("/api/tags/507f1f77bcf86cd799439011").set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(404);
    });

    it("should return 400 for invalid tag ID", async () => {
      const res = await request(app).get("/api/tags/invalid-id").set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(400);
    });
  });

  describe("PUT /api/tags/:id", () => {
    let tagId: string;

    beforeEach(async () => {
      const res = await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "Old Name" });
      tagId = res.body.data._id;
    });

    it("should update tag name", async () => {
      const res = await request(app)
        .put(`/api/tags/${tagId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ name: "New Name" });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe("New Name");
    });

    it("should update tag color", async () => {
      const res = await request(app)
        .put(`/api/tags/${tagId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ color: "#ec4899" });

      expect(res.status).toBe(200);
      expect(res.body.data.color).toBe("#ec4899");
    });

    it("should return 409 when updating to existing tag name", async () => {
      await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "Existing" });

      const res = await request(app)
        .put(`/api/tags/${tagId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ name: "Existing" });

      expect(res.status).toBe(409);
    });

    it("should return 404 for non-existent tag", async () => {
      const res = await request(app)
        .put("/api/tags/507f1f77bcf86cd799439011")
        .set("Authorization", `Bearer ${authToken}`)
        .send({ name: "New Name" });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/tags/:id", () => {
    let tagId: string;

    beforeEach(async () => {
      const res = await request(app).post("/api/tags").set("Authorization", `Bearer ${authToken}`).send({ name: "To Delete" });
      tagId = res.body.data._id;
    });

    it("should delete tag", async () => {
      const res = await request(app).delete(`/api/tags/${tagId}`).set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify deletion
      const listRes = await request(app).get("/api/tags").set("Authorization", `Bearer ${authToken}`);
      expect(listRes.body.data).toHaveLength(0);
    });

    it("should return 404 for non-existent tag", async () => {
      const res = await request(app).delete("/api/tags/507f1f77bcf86cd799439011").set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(404);
    });
  });
});
