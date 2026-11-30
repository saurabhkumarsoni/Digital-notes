import express from "express";
import { register, login } from "../controllers/authController.js";
import { getProfile, updateProfile, uploadProfileImage } from "../controllers/profileController.js";
import { protect } from "../middleware/auth.js";
import { uploadProfileImage as receiveProfileImage } from "../middleware/profileImageUpload.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { loginSchema, registerSchema, updateProfileSchema } from "../validators/authSchemas.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User registration and login
 */

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     summary: Log in a user
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: User logged in successfully
 *       401:
 *         description: Invalid credentials
 *       500:
 *         description: Login failed
 */
router.post("/login", validateRequest(loginSchema), login);

/**
 * @swagger
 * /api/users/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - firstName
 *               - lastName
 *               - userId
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Password123
 *               firstName:
 *                 type: string
 *                 example: John
 *               lastName:
 *                 type: string
 *                 example: Doe
 *               userId:
 *                 type: string
 *                 example: johndoe01
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *       400:
 *         description: Email already exists
 *       500:
 *         description: Registration failed
 */
router.post("/register", validateRequest(registerSchema), register);

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get the signed-in user's profile
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Profile details
 */
router.get("/profile", protect, getProfile);

/**
 * @swagger
 * /api/users/profile:
 *   patch:
 *     summary: Update profile details
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               userId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.patch("/profile", protect, validateRequest(updateProfileSchema), updateProfile);

/**
 * @swagger
 * /api/users/profile/image:
 *   put:
 *     summary: Upload a profile image (JPG, PNG, or WebP, up to 2 MB)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [profileImage]
 *             properties:
 *               profileImage:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile image updated
 */
router.put("/profile/image", protect, receiveProfileImage, uploadProfileImage);

export default router;
