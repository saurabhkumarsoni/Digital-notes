import express from "express";
import { searchNotes, getSearchSuggestions } from "../controllers/searchController";
import { protect } from "../middleware/auth";

const router = express.Router();

// All search routes require authentication
router.use(protect);

// Search operations
router.get("/search", searchNotes);
router.get("/search/suggestions", getSearchSuggestions);

export default router;
