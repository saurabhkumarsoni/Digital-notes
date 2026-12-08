import express from "express";
import {
  encryptNote,
  decryptNote,
  getEncryptionInfo,
  changePassword,
  removeEncryption,
  getEncryptedNotes,
} from "../controllers/encryptionController";
import { protect } from "../middleware/auth";

const router = express.Router();

// All encryption routes require authentication
router.use(protect);

// Get all encrypted notes
router.get("/notes/encrypted", getEncryptedNotes);

// Encryption operations
router.post("/notes/:id/encrypt", encryptNote);
router.post("/notes/:id/decrypt", decryptNote);
router.get("/notes/:id/encryption-info", getEncryptionInfo);
router.put("/notes/:id/change-password", changePassword);
router.delete("/notes/:id/encryption", removeEncryption);

export default router;
