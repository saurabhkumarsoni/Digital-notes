# Phase 1: Enhanced Note Features - Implementation Plan

## Overview
This phase adds rich text editing, markdown support, auto-save, tags, folders, version history, and file attachments to the Notes API.

## Features to Implement

### 1. Rich Text & Markdown Support ✅ COMPLETE
- [x] Add `contentType` field to notes (plain, markdown, html)
- [x] Store rich text as HTML or Markdown
- [x] Add markdown parser/renderer on backend
- [x] Validate HTML content (prevent XSS)
- [x] Content sanitization utility
- [x] Unit tests (19/19 passing)

### 2. Tags System ✅ COMPLETE
- [x] Create Tag model
- [x] Add tags array to Note model
- [x] Tag CRUD operations
- [x] Tag filtering in list notes
- [x] Tag autocomplete/suggestions
- [x] Unit tests (17/17 passing)
- [x] Integration tests (17/17 passing)

### 3. Folders System ✅ COMPLETE
- [x] Create Folder model (hierarchical)
- [x] Add folderId to Note model
- [x] Folder CRUD operations
- [x] Move notes between folders
- [x] Folder tree navigation
- [x] Circular reference prevention
- [x] Unit tests (19/19 passing)

### 4. Auto-Save Functionality ✅ COMPLETE
- [x] Add `lastAutoSavedAt` timestamp
- [x] Add `isDraft` flag
- [x] Auto-save endpoint (relaxed validation)
- [x] Publish draft endpoint
- [x] Skip validation for drafts

### 5. Version History ✅ COMPLETE
- [x] Create NoteVersion model
- [x] Save version on significant changes
- [x] List versions endpoint
- [x] Restore from version endpoint
- [x] Get specific version
- [x] Automatic cleanup (keep last 20)
- [x] Version created on note updates

### 6. File Attachments ✅ COMPLETE
- [x] Create Attachment model
- [x] File upload endpoint (multipart/form-data)
- [x] Link attachments to notes
- [x] File download endpoint
- [x] File deletion with cleanup
- [x] File size limits (15MB per file)
- [x] File type validation
- [x] Support images, PDFs, docs, audio, video
- [x] Automatic cleanup on note deletion

---

## Database Schema Changes

### Note Model Extensions
```typescript
interface INote {
  // Existing fields...
  name: string;
  content: string;
  
  // NEW: Rich text support
  contentType: 'plain' | 'markdown' | 'html';
  
  // NEW: Organization
  tags: mongoose.Types.ObjectId[];  // References to Tag
  folderId: mongoose.Types.ObjectId | null;  // Reference to Folder
  
  // NEW: Auto-save
  isDraft: boolean;
  lastAutoSavedAt: Date | null;
  
  // NEW: Attachments
  attachments: mongoose.Types.ObjectId[];  // References to Attachment
  
  // Existing fields...
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
```

### New Models

#### Tag Model
```typescript
interface ITag {
  name: string;
  color: string;
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
}
```

#### Folder Model
```typescript
interface IFolder {
  name: string;
  parentId: mongoose.Types.ObjectId | null;  // For nested folders
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
```

#### NoteVersion Model
```typescript
interface INoteVersion {
  noteId: mongoose.Types.ObjectId;
  content: string;
  contentType: string;
  name: string;
  versionNumber: number;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
}
```

#### Attachment Model
```typescript
interface IAttachment {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  noteId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  uploadedAt: Date;
}
```

---

## API Endpoints to Add

### Tags
- `POST /api/tags` - Create tag
- `GET /api/tags` - List user's tags
- `PUT /api/tags/:id` - Update tag
- `DELETE /api/tags/:id` - Delete tag
- `POST /api/notes/:id/tags` - Add tags to note
- `DELETE /api/notes/:id/tags/:tagId` - Remove tag from note

### Folders
- `POST /api/folders` - Create folder
- `GET /api/folders` - List user's folders (tree structure)
- `PUT /api/folders/:id` - Update folder
- `DELETE /api/folders/:id` - Delete folder (move notes to root)
- `PUT /api/notes/:id/move` - Move note to folder

### Auto-Save
- `PUT /api/notes/:id/autosave` - Auto-save note (less validation)
- `POST /api/notes/autosave` - Create draft note

### Version History
- `GET /api/notes/:id/versions` - List note versions
- `GET /api/notes/:id/versions/:versionId` - Get specific version
- `POST /api/notes/:id/restore/:versionId` - Restore from version

### Attachments
- `POST /api/notes/:id/attachments` - Upload attachment
- `GET /api/notes/:id/attachments` - List note attachments
- `GET /api/attachments/:id` - Download attachment
- `DELETE /api/attachments/:id` - Delete attachment

---

## Implementation Steps

### Step 1: Tags System
1. Create Tag model and schema
2. Update Note model to include tags array
3. Create tag service with CRUD operations
4. Create tag routes and controllers
5. Add tag validation with Zod
6. Update note list to filter by tags
7. Add tests for tag functionality

### Step 2: Folders System
1. Create Folder model (with parent-child relationship)
2. Update Note model to include folderId
3. Create folder service with CRUD and tree operations
4. Create folder routes and controllers
5. Add folder validation
6. Update note list to filter by folder
7. Add tests for folder functionality

### Step 3: Rich Text & Markdown
1. Add contentType field to Note model
2. Install markdown parser (marked, markdown-it)
3. Add HTML sanitization (DOMPurify, sanitize-html)
4. Update note validators for new field
5. Add markdown preview endpoint (optional)
6. Add tests for content type handling

### Step 4: Auto-Save
1. Add isDraft and lastAutoSavedAt to Note model
2. Create auto-save endpoint (relaxed validation)
3. Add conflict detection logic
4. Update note service to handle drafts
5. Add tests for auto-save

### Step 5: Version History
1. Create NoteVersion model
2. Create service to save versions on update
3. Add version list/restore endpoints
4. Implement version diff logic (optional)
5. Add cleanup strategy (keep last N versions)
6. Add tests for versioning

### Step 6: File Attachments
1. Create Attachment model
2. Install multer for file uploads
3. Configure file storage (local or S3)
4. Create attachment routes and controllers
5. Add file validation (size, type)
6. Implement file cleanup on note deletion
7. Add tests for attachments

---

## Technical Decisions

### Content Storage
- **Markdown:** Store as markdown, render on client
- **HTML:** Store sanitized HTML to prevent XSS
- **Plain:** Store as-is (current behavior)

### File Storage
- **Phase 1:** Local filesystem in `uploads/` directory
- **Future:** Cloud storage (S3, Azure Blob)

### Version History Strategy
- Create version on:
  - Every manual save (not auto-save)
  - Major edits (>10% content change)
- Keep last 20 versions per note
- Auto-cleanup older versions

### Auto-Save Strategy
- Separate endpoint with relaxed validation
- Update `lastAutoSavedAt` timestamp
- Don't create version history entries
- Client should debounce auto-save (5-10 seconds)

---

## Package Dependencies

### New Production Dependencies
```json
{
  "marked": "^12.0.0",           // Markdown parser
  "sanitize-html": "^2.12.1",    // HTML sanitizer
  "multer": "^1.4.5-lts.1",      // File uploads
  "mime-types": "^2.1.35"        // MIME type detection
}
```

### New Dev Dependencies
```json
{
  "@types/marked": "^6.0.0",
  "@types/multer": "^1.4.11",
  "@types/sanitize-html": "^2.11.0",
  "@types/mime-types": "^2.1.4"
}
```

---

## Security Considerations

1. **XSS Prevention:** Sanitize all HTML content
2. **File Upload Limits:** Max 10MB per file, max 50MB per note
3. **File Type Validation:** Whitelist allowed MIME types
4. **Path Traversal:** Validate filenames, use UUID names
5. **Access Control:** Verify user owns note/attachment
6. **Rate Limiting:** Add stricter limits for upload endpoints

---

## Testing Strategy

- **Unit Tests:** Models, services, utilities
- **Integration Tests:** API endpoints with file uploads
- **Coverage Target:** Maintain 75%+
- **Test Data:** Create fixtures for tags, folders, versions

---

## Migration Strategy

1. Add new fields to existing Note model (with defaults)
2. Create new collections: tags, folders, noteVersions, attachments
3. Run migration script to set default values
4. Backward compatible API (new fields optional)

---

## Success Criteria

- [ ] All new models created and tested
- [ ] All new endpoints implemented and documented in Swagger
- [ ] File uploads working with validation
- [ ] Version history saves and restores correctly
- [ ] Tags and folders organize notes properly
- [ ] Auto-save prevents data loss
- [ ] Test coverage remains above 75%
- [ ] No breaking changes to existing API

---

## Timeline Estimate

- **Tags System:** 4-6 hours
- **Folders System:** 4-6 hours
- **Rich Text/Markdown:** 3-4 hours
- **Auto-Save:** 2-3 hours
- **Version History:** 6-8 hours
- **File Attachments:** 8-10 hours
- **Testing & Documentation:** 6-8 hours

**Total:** ~35-45 hours

---

## Next Phase Preview (Phase 2)

- Real-time collaboration
- Note sharing and permissions
- Full-text search with Elasticsearch
- Note templates
- Export to PDF/Word
- Note encryption

---

**Status:** 🚀 Ready to Begin
**Current Phase:** Phase 1
**Next Step:** Implement Tags System
