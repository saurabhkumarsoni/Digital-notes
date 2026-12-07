# Phase 1 Testing Guide

## Prerequisites

1. **Backend API running**
   ```bash
   cd notes-api
   npm install
   npm run dev
   ```
   Backend should be running on `http://localhost:5000`

2. **Frontend running**
   ```bash
   cd notes-ui
   npm install
   ng serve
   ```
   Frontend should be running on `http://localhost:4200`

3. **MongoDB running**
   - Ensure MongoDB is accessible
   - Connection string in `notes-api/.env`

## Test Scenarios

### 1. Tag Management

#### Create Tags
1. Open the application
2. Click "Tags" button in header
3. Click "+ New Tag" button
4. Enter tag name (e.g., "Work")
5. Select a color
6. Click "Create"
7. ✅ Tag appears in list

#### Filter by Tags
1. Click on a tag in the tag manager
2. ✅ Notes grid updates to show only tagged notes
3. Click another tag
4. ✅ Notes with either tag shown (OR filter)
5. Click "Clear filters"
6. ✅ All notes shown again

#### Assign Tags to Note
1. Click "New note" or edit existing note
2. Scroll to "Tags" section
3. Click tags to assign them
4. Save the note
5. ✅ Tags saved with note
6. ✅ Note appears when filtering by those tags

#### Delete Tag
1. Open tag manager
2. Hover over a tag
3. Click the "×" button
4. Confirm deletion
5. ✅ Tag removed from list
6. ✅ Tag removed from all notes

### 2. Folder Organization

#### Create Folders
1. Look at folder sidebar on the left
2. Click "+" button
3. Enter folder name (e.g., "Personal")
4. Click "Create"
5. ✅ Folder appears in sidebar

#### Create Nested Folder
1. Create a parent folder
2. Click on parent folder to select it
3. Click "+" button
4. Enter subfolder name
5. ✅ Subfolder appears indented under parent

#### Filter by Folder
1. Click on a folder in sidebar
2. ✅ Notes grid shows only notes in that folder
3. Click "All Notes"
4. ✅ All notes shown again

#### Assign Note to Folder
1. Create or edit a note
2. Note form has `folderId` (auto-assigned if folder selected)
3. Save note
4. ✅ Note appears in that folder

#### Delete Folder
1. Hover over folder in sidebar
2. Click "×" button
3. Confirm deletion
4. ✅ Folder removed
5. ✅ Notes moved to root (All Notes)

### 3. Rich Text Editor

#### Plain Text Mode
1. Create new note
2. Content type is "Plain" by default
3. Type text in editor
4. ✅ Text saved as-is

#### Markdown Mode
1. Create new note
2. Click "Markdown" button
3. Click "B" button to insert **bold**
4. Click "Preview" button
5. ✅ Markdown rendered as HTML
6. Click "Edit" to go back
7. Save note
8. ✅ Markdown stored in database

#### HTML Mode
1. Create new note
2. Click "HTML" button
3. Enter HTML: `<strong>Bold text</strong>`
4. Click "Preview"
5. ✅ HTML rendered
6. Save note
7. ✅ HTML sanitized and stored

### 4. Auto-Save

#### Create New Note with Auto-Save
1. Click "New note"
2. Enter title: "Test Auto-Save"
3. Enter content: "This will auto-save"
4. Wait 5 seconds (don't click Save)
5. ✅ "Saving..." appears in header
6. ✅ Changes to "Auto-saved"
7. Close editor
8. Reopen note
9. ✅ Content was saved

#### Edit Existing Note
1. Open an existing note
2. Make changes to content
3. Wait 5 seconds
4. ✅ Auto-save indicator appears
5. Close editor without clicking Save
6. Reopen note
7. ✅ Changes were saved

#### Auto-Save with Invalid Data
1. Open editor
2. Delete title (make it empty)
3. Wait 5 seconds
4. ✅ Auto-save does NOT trigger (invalid form)

### 5. Version History

#### Create Versions
1. Create a note with content "Version 1"
2. Save the note
3. Edit the note, change to "Version 2"
4. Save the note
5. Edit again, change to "Version 3"
6. Save the note

#### View Versions
1. While editing the note
2. Click the version history icon (clock)
3. ✅ Modal opens showing all versions
4. ✅ Each version shows timestamp

#### Preview Version
1. In version history modal
2. Click on a version
3. ✅ Preview pane shows content
4. ✅ Version is highlighted

#### Restore Version
1. Select an old version
2. Click "Restore this version"
3. Confirm restoration
4. ✅ Content loaded into editor
5. ✅ Modal closes
6. Save the note
7. ✅ Old version now current

### 6. File Attachments

#### Upload Files
1. Create or edit a note
2. Save it first (attachments need note ID)
3. Scroll to "Attachments" section
4. Click "📎 Add Files"
5. Select one or more files
6. ✅ Progress bar appears
7. ✅ Files uploaded
8. ✅ File list shows uploaded files

#### View Attachment Info
1. Look at uploaded file
2. ✅ File icon matches type
3. ✅ File name displayed
4. ✅ File size shown

#### Download File
1. Click download button (⬇️)
2. ✅ File downloads to computer
3. ✅ Filename matches original

#### Delete Attachment
1. Click delete button (🗑️)
2. Confirm deletion
3. ✅ File removed from list
4. ✅ File deleted from server

### 7. Combined Filtering

#### Filter by Tag + Folder
1. Select a folder in sidebar
2. Open tag manager
3. Select one or more tags
4. ✅ "Filtered by 2 tags, 1 folder" appears
5. ✅ Only notes matching BOTH filters shown
6. Click "Clear filters"
7. ✅ All notes shown

### 8. Mobile Responsive

#### Test on Mobile
1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select iPhone or Android device
4. ✅ Folder sidebar stacks on top
5. ✅ Tag manager responsive
6. ✅ Note cards stack vertically
7. ✅ Editor modal fits screen
8. ✅ All buttons accessible

## Expected Behaviors

### Auto-Save Rules
- ✅ Only triggers with valid title (3+ chars) and content (10+ chars)
- ✅ Debounces 5 seconds after last change
- ✅ Shows "Saving..." → "Auto-saved" → clears after 3s
- ✅ Creates draft note if new (gets ID)
- ✅ Updates existing note
- ✅ Manual save clears auto-save timer

### Version History Rules
- ✅ Only available for saved notes (not new drafts)
- ✅ Manual saves create versions
- ✅ Auto-saves do NOT create versions
- ✅ Restore creates version of current state first
- ✅ Keeps last 20 versions per note

### Tag Filtering Rules
- ✅ Multiple tags = OR filter (notes with ANY selected tag)
- ✅ Combining tag + folder = AND filter
- ✅ Deleting tag removes it from all notes
- ✅ Tag colors persist

### Folder Rules
- ✅ Notes can be in one folder or root
- ✅ Deleting folder moves notes to root
- ✅ Circular references prevented by backend
- ✅ Tree structure expands/collapses

### Attachment Rules
- ✅ Max 15MB per file
- ✅ Max 10 files per note (backend limit)
- ✅ Supported types: images, docs, PDFs, audio, video
- ✅ Files deleted when note deleted
- ✅ UUID filenames on server (security)

## Common Issues

### Auto-Save Not Working
- Check: Title has 3+ characters
- Check: Content has 10+ characters
- Check: Wait full 5 seconds
- Check: Backend API running
- Check: Console for errors

### Version History Button Missing
- Note must be saved first
- New unsaved notes don't have versions
- Save the note, then button appears

### Attachments Section Missing
- Note must be saved first
- New notes get ID after first save
- Save note, then attachments appear

### Tags Not Filtering
- Check: Backend API `/api/notes?tags=` endpoint
- Check: Tags array passed correctly
- Check: Console network tab

### Folder Sidebar Not Showing
- Click folder icon button to toggle
- Check: `showFolderSidebar` default is true
- May be hidden on small screens

## API Verification

### Check Backend Endpoints

```bash
# Tags
curl http://localhost:5000/api/tags -H "Authorization: Bearer YOUR_TOKEN"

# Folders
curl http://localhost:5000/api/folders -H "Authorization: Bearer YOUR_TOKEN"

# Notes with filters
curl "http://localhost:5000/api/notes?tags=TAG_ID&folderId=FOLDER_ID" -H "Authorization: Bearer YOUR_TOKEN"

# Versions
curl http://localhost:5000/api/notes/NOTE_ID/versions -H "Authorization: Bearer YOUR_TOKEN"

# Attachments
curl http://localhost:5000/api/notes/NOTE_ID/attachments -H "Authorization: Bearer YOUR_TOKEN"
```

## Browser Console

### Useful Console Commands

```javascript
// Check form value
angular.element(document.querySelector('app-notes')).componentInstance.noteForm.value

// Check selected tags
angular.element(document.querySelector('app-notes')).componentInstance.selectedTags

// Check selected folder
angular.element(document.querySelector('app-notes')).componentInstance.selectedFolderId

// Trigger manual save
angular.element(document.querySelector('app-notes')).componentInstance.onSubmit()
```

## Success Criteria

All features working:
- ✅ Tag CRUD and filtering
- ✅ Folder tree and filtering
- ✅ Rich text with 3 modes
- ✅ Auto-save every 5 seconds
- ✅ Version history and restore
- ✅ File upload/download/delete
- ✅ Combined filtering
- ✅ Responsive layout
- ✅ No console errors
- ✅ All API calls succeed

## Troubleshooting

### TypeScript Errors
```bash
cd notes-ui
npm install
ng build --configuration development
```

### Module Not Found
- Check all imports in notes.ts
- Verify component files exist
- Run `ng build` to see errors

### API 404 Errors
- Verify backend running on :5000
- Check API routes registered in app.ts
- Test endpoints with curl

### CORS Errors
- Check backend CORS config
- Verify CLIENT_ORIGIN in .env
- Restart backend after changes

## Performance Testing

### Load Testing
1. Create 100+ notes
2. Add tags to all notes
3. Organize into folders
4. ✅ Pagination works
5. ✅ Filtering is fast
6. ✅ No memory leaks

### Auto-Save Load
1. Open 3 notes in separate tabs
2. Edit all simultaneously
3. ✅ Each auto-saves independently
4. ✅ No race conditions
5. ✅ All saves succeed

---

**Happy Testing! 🚀**
