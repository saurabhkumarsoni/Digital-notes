import { registerUser, loginUser } from "@/services/authService";
import User from "@/models/userModel";
import ServiceError from "@/services/serviceError";
import "../setup";

describe("AuthService", () => {
  describe("registerUser", () => {
    it("should register a new user", async () => {
      const userData = {
        email: "test@example.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
        userId: "johndoe",
      };

      const token = await registerUser(userData);

      expect(token).toBeDefined();
      expect(typeof token).toBe("string");

      const user = await User.findOne({ email: userData.email });
      expect(user).toBeDefined();
      expect(user?.email).toBe(userData.email);
      expect(user?.firstName).toBe(userData.firstName);
      expect(user?.role).toBe("user");
    });

    it("should hash the password", async () => {
      const userData = {
        email: "test2@example.com",
        password: "password123",
        firstName: "Jane",
        lastName: "Doe",
        userId: "janedoe",
      };

      await registerUser(userData);

      const user = await User.findOne({ email: userData.email }).select("+password");
      expect(user?.password).toBeDefined();
      expect(user?.password).not.toBe(userData.password);
    });

    it("should throw error for duplicate email", async () => {
      const userData = {
        email: "duplicate@example.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
        userId: "johndoe1",
      };

      await registerUser(userData);

      await expect(
        registerUser({
          ...userData,
          userId: "johndoe2",
        })
      ).rejects.toThrow(ServiceError);
    });

    it("should throw error for duplicate userId", async () => {
      const userData = {
        email: "user1@example.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
        userId: "duplicateid",
      };

      await registerUser(userData);

      await expect(
        registerUser({
          ...userData,
          email: "user2@example.com",
        })
      ).rejects.toThrow();
    });
  });

  describe("loginUser", () => {
    beforeEach(async () => {
      await registerUser({
        email: "logintest@example.com",
        password: "password123",
        firstName: "Login",
        lastName: "Test",
        userId: "logintest",
      });
    });

    it("should login with correct credentials", async () => {
      const token = await loginUser("logintest@example.com", "password123");

      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
    });

    it("should throw error with incorrect password", async () => {
      await expect(loginUser("logintest@example.com", "wrongpassword")).rejects.toThrow(ServiceError);

      await expect(loginUser("logintest@example.com", "wrongpassword")).rejects.toThrow("Invalid credentials");
    });

    it("should throw error with non-existent email", async () => {
      await expect(loginUser("nonexistent@example.com", "password123")).rejects.toThrow(ServiceError);
    });
  });
});
