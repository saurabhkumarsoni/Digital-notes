import { mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { RequestHandler } from "express";
import multer from "multer";

const uploadDirectory = join(process.cwd(), "uploads", "profiles");
const allowedTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

await mkdir(uploadDirectory, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (_req, file, callback) => {
      callback(null, `${randomUUID()}${allowedTypes[file.mimetype]}`);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!allowedTypes[file.mimetype]) {
      callback(new Error("Upload a JPG, PNG, or WebP image"));
      return;
    }
    callback(null, true);
  },
});

export const uploadProfileImage: RequestHandler = (req, res, next) => {
  upload.single("profileImage")(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    const message = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE"
      ? "Profile image must be 2 MB or smaller"
      : error instanceof Error ? error.message : "Image upload failed";
    res.status(400).json({ message });
  });
};

