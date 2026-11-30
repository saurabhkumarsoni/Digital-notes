import express from "express";
import { register, login } from "../controllers/authController.js";
import { getProfile, updateProfile, uploadProfileImage } from "../controllers/profileController.js";
import { protect } from "../middleware/auth.js";
import { uploadProfileImage as receiveProfileImage } from "../middleware/profileImageUpload.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { loginSchema, registerSchema, updateProfileSchema } from "../validators/authSchemas.js";

const router = express.Router();

router.post("/login", validateRequest(loginSchema), login);
router.post("/register", validateRequest(registerSchema), register);

router.get("/profile", protect, getProfile);
router.patch("/profile", protect, validateRequest(updateProfileSchema), updateProfile);
router.put("/profile/image", protect, receiveProfileImage, uploadProfileImage);

export default router;
