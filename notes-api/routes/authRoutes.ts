import express from "express";
import { register, login } from "@/controllers/authController";
import { getProfile, updateProfile, uploadProfileImage } from "@/controllers/profileController";
import { protect } from "@/middleware/auth";
import { uploadProfileImage as receiveProfileImage } from "@/middleware/profileImageUpload";
import { validateRequest } from "@/middleware/validateRequest";
import { loginSchema, registerSchema, updateProfileSchema } from "@/validators/authSchemas";

const router = express.Router();

router.post("/login", validateRequest(loginSchema), login);
router.post("/register", validateRequest(registerSchema), register);

router.get("/profile", protect, getProfile);
router.patch("/profile", protect, validateRequest(updateProfileSchema), updateProfile);
router.put("/profile/image", protect, receiveProfileImage, uploadProfileImage);

export default router;
