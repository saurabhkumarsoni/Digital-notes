export interface Note {
  _id?: string;
  name: string;
  content: string;
  category?: string;
  priority?: 'Low' | 'Medium' | 'High';
  color?: string;
  reminderAt?: string | null;
  isPinned?: boolean;
  isImportant?: boolean;
  isArchived?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
