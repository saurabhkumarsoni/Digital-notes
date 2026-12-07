import { Component, OnInit, ChangeDetectorRef, NgZone, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import Swal from 'sweetalert2';
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { NoteService } from '../../services/note';
import { TagService } from '../../services/tag.service';
import { FolderService } from '../../services/folder.service';
import { Note, Tag, Folder } from '../../models/note.model';
import { TagManager } from '../tag-manager/tag-manager';
import { FolderSidebar } from '../folder-sidebar/folder-sidebar';
import { RichEditor } from '../rich-editor/rich-editor';
import { VersionHistory } from '../version-history/version-history';
import { AttachmentList } from '../attachment-list/attachment-list';

type NoteView = 'all' | 'pinned' | 'important' | 'archived';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    HttpClientModule,
    FormsModule,
    TagManager,
    FolderSidebar,
    RichEditor,
    VersionHistory,
    AttachmentList,
  ],
  templateUrl: './notes.html',
  styleUrl: './notes.css',
})
export class Notes implements OnInit, OnDestroy {
  sortBy = 'createdAt';
  sortOrder = 'desc';
  activeView: NoteView = 'all';
  currentPage = 1;
  totalPages = 1;
  totalNotes = 0;
  limit = 12;
  isLoading = false;
  isSaving = false;
  isEditorOpen = false;
  searchTerm = '';
  notes: Note[] = [];
  noteForm!: FormGroup;
  editingNoteId: string | null = null;
  private searchDebounceHandle?: ReturnType<typeof setTimeout>;
  private editorReturnFocus: HTMLElement | null = null;
  readonly categories = ['Personal', 'Work', 'Ideas', 'Meetings', 'Other'];
  readonly colors = [
    { name: 'Soft yellow', value: '#fff1a8' },
    { name: 'Mint green', value: '#d3f1df' },
    { name: 'Sky blue', value: '#d8e8ff' },
    { name: 'Soft pink', value: '#f8d9e8' },
    { name: 'Lavender', value: '#e7dcfb' },
    { name: 'Peach', value: '#ffe0c2' },
  ];

  // Phase 1: New state variables
  selectedTags: string[] = [];
  selectedFolderId: string | null = null;
  showVersionHistory = false;
  lastAutoSaveTime: Date | null = null;
  autoSaveStatus = '';
  showTagManager = false;
  showFolderSidebar = true;
  private destroy$ = new Subject<void>();
  private autoSaveTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private noteService: NoteService,
    private tagService: TagService,
    private folderService: FolderService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private zone: NgZone
  ) {}

  ngOnInit(): void {
    this.noteForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      content: ['', [Validators.required, Validators.minLength(10)]],
      contentType: ['plain'],
      category: ['Personal', Validators.required],
      priority: ['Medium', Validators.required],
      color: [this.colors[0].value, Validators.required],
      reminderAt: [''],
      isPinned: [false],
      isImportant: [false],
      tags: [[]],
      folderId: [null],
    });
    this.getAllNotes();
    this.setupAutoSave();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer);
    }
  }

  get viewTitle(): string {
    return { all: 'All notes', pinned: 'Pinned notes', important: 'Important notes', archived: 'Archived notes' }[this.activeView];
  }

  getAllNotes(): void {
    this.isLoading = true;
    const request = this.searchTerm.trim()
      ? this.noteService.searchNotes(this.searchTerm.trim(), this.currentPage, this.limit, this.sortBy, this.sortOrder, this.activeView)
      : this.noteService.getNotes(
          this.currentPage,
          this.limit,
          this.sortBy,
          this.sortOrder,
          this.activeView,
          this.selectedTags.length > 0 ? this.selectedTags : undefined,
          this.selectedFolderId !== null ? this.selectedFolderId : undefined
        );

    request.subscribe({
      next: (response) => this.zone.run(() => {
        this.notes = response.notes;
        this.totalPages = response.totalPages || 1;
        this.totalNotes = response.total ?? response.notes.length;
        this.isLoading = false;
        this.cdr.markForCheck();
      }),
      error: () => this.zone.run(() => {
        this.isLoading = false;
        this.cdr.markForCheck();
        Swal.fire({ toast: true, position: 'top-end', title: 'Could not load notes', icon: 'error', showConfirmButton: false, timer: 2600 });
      }),
    });
  }

  openCreate(): void {
    this.editorReturnFocus = document.activeElement as HTMLElement;
    this.editingNoteId = null;
    this.noteForm.reset({
      name: '',
      content: '',
      contentType: 'plain',
      category: 'Personal',
      priority: 'Medium',
      color: this.colors[0].value,
      reminderAt: '',
      isPinned: false,
      isImportant: false,
      tags: [],
      folderId: this.selectedFolderId,
    });
    this.isEditorOpen = true;
    this.lastAutoSaveTime = null;
    this.autoSaveStatus = '';
    setTimeout(() => document.getElementById('noteTitle')?.focus(), 0);
  }

  openEdit(note: Note): void {
    this.editorReturnFocus = document.activeElement as HTMLElement;
    this.editingNoteId = note._id ?? null;
    this.noteForm.reset({
      name: note.name,
      content: note.content,
      contentType: note.contentType || 'plain',
      category: note.category || 'Personal',
      priority: note.priority || 'Medium',
      color: note.color || this.colors[0].value,
      reminderAt: note.reminderAt ? this.toLocalDateTime(note.reminderAt) : '',
      isPinned: !!note.isPinned,
      isImportant: !!note.isImportant,
      tags: note.tags || [],
      folderId: note.folderId || null,
    });
    this.isEditorOpen = true;
    this.lastAutoSaveTime = note.lastAutoSavedAt ? new Date(note.lastAutoSavedAt) : null;
    this.autoSaveStatus = '';
    setTimeout(() => document.getElementById('noteTitle')?.focus(), 0);
  }

  onSubmit(): void {
    if (this.isSaving) return;
    if (this.noteForm.invalid) {
      this.noteForm.markAllAsTouched();
      return;
    }
    this.isSaving = true;

    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer);
    }

    const note: Note = {
      ...this.noteForm.value,
      reminderAt: this.noteForm.value.reminderAt ? new Date(this.noteForm.value.reminderAt).toISOString() : null,
      isDraft: false,
    };
    const request = this.editingNoteId
      ? this.noteService.updateNote(this.editingNoteId, note)
      : this.noteService.addNote(note);

    request.subscribe({
      next: () => {
        this.isSaving = false;
        this.isEditorOpen = false;
        this.editingNoteId = null;
        this.lastAutoSaveTime = null;
        this.autoSaveStatus = '';
        setTimeout(() => this.editorReturnFocus?.focus(), 0);
        this.currentPage = 1;
        this.getAllNotes();
        Swal.fire({ toast: true, position: 'top-end', title: 'Note saved', icon: 'success', showConfirmButton: false, timer: 1800 });
      },
      error: (error) => {
        this.isSaving = false;
        Swal.fire({ title: 'Could not save note', text: error.error?.message || 'Please try again.', icon: 'error', confirmButtonColor: '#315d48' });
      },
    });
  }

  cancelEdit(): void {
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer);
    }
    this.isEditorOpen = false;
    this.editingNoteId = null;
    this.lastAutoSaveTime = null;
    this.autoSaveStatus = '';
    this.noteForm.reset({
      name: '',
      content: '',
      contentType: 'plain',
      category: 'Personal',
      priority: 'Medium',
      color: this.colors[0].value,
      reminderAt: '',
      isPinned: false,
      isImportant: false,
      tags: [],
      folderId: null,
    });
    setTimeout(() => this.editorReturnFocus?.focus(), 0);
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget && !this.isSaving) this.cancelEdit();
  }

  onEditorKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !this.isSaving) {
      event.preventDefault();
      this.cancelEdit();
      return;
    }
    if (event.key !== 'Tab') return;
    const dialog = event.currentTarget as HTMLElement;
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  onDelete(id: string): void {
    Swal.fire({
      title: 'Delete this note?', text: 'This note will be permanently removed.', icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#b84e4e', cancelButtonColor: '#64736a',
      confirmButtonText: 'Delete note', cancelButtonText: 'Keep note',
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.noteService.deleteNote(id).subscribe({
        next: () => { this.getAllNotes(); Swal.fire({ toast: true, position: 'top-end', title: 'Note deleted', icon: 'success', showConfirmButton: false, timer: 1800 }); },
        error: () => Swal.fire({ title: 'Could not delete note', icon: 'error', confirmButtonColor: '#315d48' }),
      });
    });
  }

  togglePin(note: Note): void { this.updateFlag(note, 'isPinned'); }
  toggleImportant(note: Note): void { this.updateFlag(note, 'isImportant'); }
  toggleArchive(note: Note): void { this.updateFlag(note, 'isArchived'); }

  private updateFlag(note: Note, field: 'isPinned' | 'isImportant' | 'isArchived'): void {
    if (!note._id) return;
    this.noteService.updateNote(note._id, { ...note, [field]: !note[field] }).subscribe({
      next: () => this.getAllNotes(),
      error: () => Swal.fire({ toast: true, position: 'top-end', title: 'Could not update note', icon: 'error', showConfirmButton: false, timer: 2200 }),
    });
  }

  onSearch(): void {
    clearTimeout(this.searchDebounceHandle);
    this.searchDebounceHandle = setTimeout(() => { this.currentPage = 1; this.getAllNotes(); }, 250);
  }
  onSortChange(): void { clearTimeout(this.searchDebounceHandle); this.currentPage = 1; this.getAllNotes(); }
  changeView(view: NoteView): void { clearTimeout(this.searchDebounceHandle); this.activeView = view; this.currentPage = 1; this.getAllNotes(); }
  changePage(page: number): void { if (page >= 1 && page <= this.totalPages) { this.currentPage = page; this.getAllNotes(); } }
  trackByNoteId(_index: number, note: Note): string { return note._id!; }
  colorFor(color?: string): string { return this.colors.some((item) => item.value === color) ? color! : this.colors[0].value; }

  private toLocalDateTime(value: string): string {
    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }

  // Phase 1: Auto-save functionality
  private setupAutoSave(): void {
    this.noteForm.valueChanges
      .pipe(debounceTime(5000), takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.isEditorOpen && !this.isSaving) {
          this.performAutoSave();
        }
      });
  }

  private performAutoSave(): void {
    if (this.noteForm.get('name')?.invalid || this.noteForm.get('content')?.invalid) {
      return;
    }

    this.autoSaveStatus = 'Saving...';
    const noteData = {
      ...this.noteForm.value,
      reminderAt: this.noteForm.value.reminderAt ? new Date(this.noteForm.value.reminderAt).toISOString() : null,
      isDraft: true,
    };

    this.noteService.autoSaveNote(this.editingNoteId, noteData).subscribe({
      next: (response) => {
        if (!this.editingNoteId && response.data._id) {
          this.editingNoteId = response.data._id;
        }
        this.lastAutoSaveTime = new Date();
        this.autoSaveStatus = 'Auto-saved';

        setTimeout(() => {
          if (this.autoSaveStatus === 'Auto-saved') {
            this.autoSaveStatus = '';
          }
        }, 3000);
      },
      error: () => {
        this.autoSaveStatus = 'Auto-save failed';
        setTimeout(() => {
          this.autoSaveStatus = '';
        }, 3000);
      },
    });
  }

  // Phase 1: Tag filtering
  onTagSelectionChange(tags: string[]): void {
    this.selectedTags = tags;
    this.currentPage = 1;
    this.getAllNotes();
  }

  onTagsUpdated(): void {
    this.getAllNotes();
  }

  toggleTagManager(): void {
    this.showTagManager = !this.showTagManager;
  }

  // Phase 1: Folder filtering
  onFolderSelectionChange(folderId: string | null): void {
    this.selectedFolderId = folderId;
    this.currentPage = 1;
    this.getAllNotes();
  }

  onFoldersUpdated(): void {
    this.getAllNotes();
  }

  toggleFolderSidebar(): void {
    this.showFolderSidebar = !this.showFolderSidebar;
  }

  // Phase 1: Version history
  openVersionHistory(): void {
    if (!this.editingNoteId) {
      Swal.fire({
        title: 'Save first',
        text: 'Please save the note before viewing version history.',
        icon: 'info',
        confirmButtonColor: '#315d48',
      });
      return;
    }
    this.showVersionHistory = true;
  }

  closeVersionHistory(): void {
    this.showVersionHistory = false;
  }

  onVersionRestored(): void {
    this.showVersionHistory = false;
    if (this.editingNoteId) {
      this.noteService.getNoteById(this.editingNoteId).subscribe({
        next: (note) => {
          this.noteForm.patchValue({
            name: note.name,
            content: note.content,
            contentType: note.contentType || 'plain',
          });
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Version restored',
            icon: 'success',
            showConfirmButton: false,
            timer: 1800,
          });
        },
        error: () => {
          Swal.fire({
            title: 'Could not load restored version',
            icon: 'error',
            confirmButtonColor: '#315d48',
          });
        },
      });
    }
  }

  // Phase 1: Content type handling
  onContentTypeChange(contentType: 'plain' | 'markdown' | 'html'): void {
    this.noteForm.patchValue({ contentType });
  }

  getFilterSummary(): string {
    const filters: string[] = [];
    if (this.selectedTags.length > 0) {
      filters.push(`${this.selectedTags.length} tag${this.selectedTags.length > 1 ? 's' : ''}`);
    }
    if (this.selectedFolderId) {
      filters.push('1 folder');
    }
    return filters.length > 0 ? `Filtered by ${filters.join(', ')}` : '';
  }

  clearFilters(): void {
    this.selectedTags = [];
    this.selectedFolderId = null;
    this.currentPage = 1;
    this.getAllNotes();
  }
}
