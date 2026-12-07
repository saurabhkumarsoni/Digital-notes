export interface Note {
  _id?: string;
  name: string;
  content: string;
  contentType?: 'plain' | 'markdown' | 'html';
  category?: string;
  priority?: 'Low' | 'Medium' | 'High';
  color?: string;
  reminderAt?: string | null;
  isPinned?: boolean;
  isImportant?: boolean;
  isArchived?: boolean;
  // Phase 1: Tags and Folders
  tags?: string[];
  folderId?: string | null;
  // Phase 1: Auto-save
  isDraft?: boolean;
  lastAutoSavedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Tag {
  _id?: string;
  name: string;
  color: string;
  userId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Folder {
  _id?: string;
  name: string;
  parentId?: string | null;
  userId?: string;
  children?: Folder[];
  createdAt?: string;
  updatedAt?: string;
}

export interface NoteVersion {
  _id?: string;
  noteId: string;
  content: string;
  contentType: string;
  name: string;
  versionNumber: number;
  createdBy: string;
  createdAt?: string;
}

export interface Attachment {
  _id?: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  noteId: string;
  userId: string;
  uploadedAt?: string;
}
