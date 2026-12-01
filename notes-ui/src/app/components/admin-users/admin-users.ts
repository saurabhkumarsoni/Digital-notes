import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AdminNote, AdminService, AdminUser } from '../../services/admin.service';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css',
})
export class AdminUsers implements OnInit, OnDestroy {
  activeTab: 'users' | 'notes' = 'users';
  users: AdminUser[] = [];
  notes: AdminNote[] = [];
  currentUserId = '';
  notesSearch = '';
  notesPage = 1;
  notesPageSize = 12;
  totalNotes = 0;
  totalNotePages = 0;
  hasLoadedNotes = false;
  isLoading = true;
  isLoadingNotes = false;
  isSavingNote = false;
  editingNoteId: string | null = null;
  noteDraft = this.emptyNoteDraft();
  private searchTimer?: ReturnType<typeof setTimeout>;
  private notesRequestId = 0;

  constructor(
    private adminService: AdminService,
    private profileService: ProfileService,
    private router: Router,
    private changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.profileService.getProfile().subscribe({
      next: (profile) => {
        if (profile.role !== 'admin') {
          this.router.navigate(['/notes']);
          return;
        }
        this.currentUserId = profile.id;
        this.loadUsers();
      },
      error: () => {
        this.isLoading = false;
        this.toast('Could not verify admin access', 'error');
        this.changeDetector.markForCheck();
      },
    });
  }

  loadUsers(): void {
    this.adminService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.toast('Could not load user accounts', 'error');
        this.changeDetector.markForCheck();
      },
    });
  }

  openTab(tab: 'users' | 'notes'): void {
    this.activeTab = tab;
    if (tab === 'notes' && !this.hasLoadedNotes) this.loadNotes();
  }

  loadNotes(): void {
    const requestId = ++this.notesRequestId;
    this.isLoadingNotes = true;
    this.changeDetector.markForCheck();
    this.adminService.getAllNotes(this.notesSearch.trim(), this.notesPage, this.notesPageSize).subscribe({
      next: (response) => {
        if (requestId !== this.notesRequestId) return;
        this.notes = response.notes;
        this.totalNotes = response.total;
        this.totalNotePages = response.totalPages;
        this.hasLoadedNotes = true;
        this.isLoadingNotes = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        if (requestId !== this.notesRequestId) return;
        this.isLoadingNotes = false;
        this.toast(error.error?.message ?? 'Could not load notes', 'error');
        this.changeDetector.markForCheck();
      },
    });
  }

  searchNotes(search: string): void {
    this.notesSearch = search;
    this.notesPage = 1;
    this.hasLoadedNotes = false;
    this.notesRequestId++;
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadNotes(), 300);
  }

  changeNotesPage(page: number): void {
    if (page < 1 || page > this.totalNotePages || page === this.notesPage) return;
    this.notesPage = page;
    this.loadNotes();
  }

  startEditing(note: AdminNote): void {
    this.editingNoteId = note.id;
    this.noteDraft = {
      name: note.name,
      content: note.content,
      category: note.category,
      priority: note.priority,
      ownerId: note.ownerId,
    };
  }

  cancelEditing(): void {
    this.editingNoteId = null;
    this.noteDraft = this.emptyNoteDraft();
  }

  saveNote(note: AdminNote): void {
    if (this.isSavingNote) return;
    this.isSavingNote = true;
    this.adminService.updateNote(note.id, this.noteDraft).subscribe({
      next: () => {
        this.isSavingNote = false;
        this.editingNoteId = null;
        this.toast('Note updated', 'success');
        this.changeDetector.markForCheck();
        this.loadNotes();
      },
      error: (error) => {
        this.isSavingNote = false;
        this.toast(error.error?.message ?? 'Could not update this note', 'error');
        this.changeDetector.markForCheck();
      },
    });
  }

  changeRole(user: AdminUser, role: AdminUser['role']): void {
    this.adminService.updateRole(user.id, role).subscribe({
      next: (updatedUser) => {
        this.users = this.users.map((item) => item.id === updatedUser.id ? updatedUser : item);
        this.toast(`Updated ${updatedUser.firstName}'s role`, 'success');
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.toast(error.error?.message ?? 'Could not update the user role', 'error');
        this.changeDetector.markForCheck();
        this.loadUsers();
      },
    });
  }

  private emptyNoteDraft() {
    return { name: '', content: '', category: 'Personal', priority: 'Medium', ownerId: '' };
  }

  ngOnDestroy(): void {
    clearTimeout(this.searchTimer);
    this.notesRequestId++;
  }

  private toast(title: string, icon: 'success' | 'error'): void {
    Swal.fire({
      toast: true,
      position: 'top-end',
      title,
      icon,
      showConfirmButton: false,
      timer: icon === 'success' ? 1800 : 2200,
    });
  }
}
