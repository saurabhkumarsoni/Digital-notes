import Note from "../models/noteModel";
import { FilterQuery } from "mongoose";
import mongoose from "mongoose";

export interface SearchQuery {
  query: string;
  userId: string | mongoose.Types.ObjectId;
  category?: string;
  priority?: string;
  tags?: string[];
  folderId?: string | null;
  fromDate?: Date;
  toDate?: Date;
  page?: number;
  limit?: number;
}

export interface SearchResult {
  notes: any[];
  total: number;
  page: number;
  totalPages: number;
  searchTime: number;
}

export class SearchService {
  /**
   * Full-text search notes
   */
  async searchNotes(searchQuery: SearchQuery): Promise<SearchResult> {
    const startTime = Date.now();
    const {
      query,
      userId,
      category,
      priority,
      tags,
      folderId,
      fromDate,
      toDate,
      page = 1,
      limit = 20,
    } = searchQuery;

    // Build MongoDB query
    const filter: FilterQuery<any> = {
      userId,
      isArchived: false, // Don't search archived notes by default
    };

    // Text search
    if (query && query.trim()) {
      filter.$text = { $search: query };
    }

    // Additional filters
    if (category) {
      filter.category = category;
    }

    if (priority) {
      filter.priority = priority;
    }

    if (tags && tags.length > 0) {
      filter.tags = { $in: tags };
    }

    if (folderId !== undefined) {
      filter.folderId = folderId;
    }

    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = fromDate;
      if (toDate) filter.createdAt.$lte = toDate;
    }

    const skip = (page - 1) * limit;

    // Execute search with text score sorting
    const searchOptions: any = {
      skip,
      limit,
    };

    if (query && query.trim()) {
      searchOptions.sort = { score: { $meta: "textScore" } };
    } else {
      searchOptions.sort = { createdAt: -1 };
    }

    const [notes, total] = await Promise.all([
      Note.find(filter, query ? { score: { $meta: "textScore" } } : {})
        .populate("tags", "name color")
        .populate("folderId", "name")
        .sort(searchOptions.sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Note.countDocuments(filter),
    ]);

    const searchTime = Date.now() - startTime;
    const totalPages = Math.ceil(total / limit);

    return {
      notes,
      total,
      page,
      totalPages,
      searchTime,
    };
  }

  /**
   * Search suggestions (autocomplete)
   */
  async getSearchSuggestions(query: string, userId: string | mongoose.Types.ObjectId, limit = 5): Promise<string[]> {
    if (!query || query.trim().length < 2) {
      return [];
    }

    const regex = new RegExp(query, "i");

    const notes = await Note.find({
      userId,
      isArchived: false,
      name: regex,
    })
      .select("name")
      .limit(limit)
      .lean();

    return notes.map((note) => note.name);
  }

  /**
   * Get recent searches (from activity log)
   */
  async getRecentSearches(userId: string | mongoose.Types.ObjectId, limit = 10): Promise<string[]> {
    // This would ideally store in a separate collection
    // For now, returning empty array
    return [];
  }

  /**
   * Search in encrypted notes (title only, as content is encrypted)
   */
  async searchEncryptedNotes(query: string, userId: string | mongoose.Types.ObjectId): Promise<any[]> {
    // Cannot search encrypted content, only metadata
    const EncryptedNote = (await import("../models/encryptedNoteModel")).default;

    const regex = new RegExp(query, "i");

    const encryptedNotes = await EncryptedNote.find({
      userId,
      encryptedTitle: regex, // This won't work well, but it's the best we can do
    })
      .populate("noteId", "category color createdAt")
      .limit(10)
      .lean();

    return encryptedNotes;
  }
}

export default new SearchService();
