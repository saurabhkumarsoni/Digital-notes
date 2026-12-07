import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FolderService } from '../../services/folder.service';
import { Folder } from '../../models/note.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-folder-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './folder-sidebar.html',
  styleUrl: './folder-sidebar.css',
})
export class FolderSidebar implements OnInit {
  @Input() selectedFolderId: string | null = null;
  @Output() selectedFolderIdChange = new EventEmitter<string | null>();
  @Output() foldersUpdated = new EventEmitter<void>();

  folders: Folder[] = [];
  isLoading = false;
  showCreateForm = false;
  newFolderName = '';
  newFolderParentId: string | null = null;
  expandedFolders = new Set<string>();

  constructor(private folderService: FolderService) {}

  ngOnInit(): void {
    this.loadFolders();
  }

  loadFolders(): void {
    this.isLoading = true;
    this.folderService.getFolders().subscribe({
      next: (response) => {
        this.folders = response.data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Could not load folders',
          icon: 'error',
          showConfirmButton: false,
          timer: 2600,
        });
      },
    });
  }

  selectFolder(folderId: string | null): void {
    this.selectedFolderId = folderId;
    this.selectedFolderIdChange.emit(folderId);
  }

  toggleExpanded(folderId: string): void {
    if (this.expandedFolders.has(folderId)) {
      this.expandedFolders.delete(folderId);
    } else {
      this.expandedFolders.add(folderId);
    }
  }

  isExpanded(folderId: string): boolean {
    return this.expandedFolders.has(folderId);
  }

  hasChildren(folder: Folder): boolean {
    return !!folder.children && folder.children.length > 0;
  }

  openCreateForm(parentId: string | null = null): void {
    this.showCreateForm = true;
    this.newFolderName = '';
    this.newFolderParentId = parentId;
  }

  cancelCreate(): void {
    this.showCreateForm = false;
    this.newFolderParentId = null;
  }

  createFolder(): void {
    if (!this.newFolderName.trim()) {
      return;
    }

    this.folderService.createFolder({
      name: this.newFolderName.trim(),
      parentId: this.newFolderParentId,
    }).subscribe({
      next: () => {
        this.loadFolders();
        this.showCreateForm = false;
        this.newFolderParentId = null;
        this.foldersUpdated.emit();
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Folder created',
          icon: 'success',
          showConfirmButton: false,
          timer: 1800,
        });
      },
      error: (error) => {
        Swal.fire({
          title: 'Could not create folder',
          text: error.error?.message || 'Please try again.',
          icon: 'error',
          confirmButtonColor: '#315d48',
        });
      },
    });
  }

  deleteFolder(folder: Folder, event: Event): void {
    event.stopPropagation();

    Swal.fire({
      title: 'Delete this folder?',
      text: 'Notes inside will be moved to the root.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b84e4e',
      cancelButtonColor: '#64736a',
      confirmButtonText: 'Delete folder',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (!result.isConfirmed || !folder._id) return;

      this.folderService.deleteFolder(folder._id).subscribe({
        next: () => {
          if (this.selectedFolderId === folder._id) {
            this.selectFolder(null);
          }
          this.loadFolders();
          this.foldersUpdated.emit();
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Folder deleted',
            icon: 'success',
            showConfirmButton: false,
            timer: 1800,
          });
        },
        error: () => {
          Swal.fire({
            title: 'Could not delete folder',
            icon: 'error',
            confirmButtonColor: '#315d48',
          });
        },
      });
    });
  }
}
