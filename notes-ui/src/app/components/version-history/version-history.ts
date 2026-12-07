import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VersionService } from '../../services/version.service';
import { NoteVersion } from '../../models/note.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-version-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './version-history.html',
  styleUrl: './version-history.css',
})
export class VersionHistory implements OnChanges {
  @Input() noteId: string | null = null;
  @Output() versionRestored = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();

  versions: NoteVersion[] = [];
  selectedVersion: NoteVersion | null = null;
  isLoading = false;

  constructor(private versionService: VersionService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['noteId'] && this.noteId) {
      this.loadVersions();
    }
  }

  loadVersions(): void {
    if (!this.noteId) return;

    this.isLoading = true;
    this.versionService.getVersions(this.noteId).subscribe({
      next: (response) => {
        this.versions = response.data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Could not load versions',
          icon: 'error',
          showConfirmButton: false,
          timer: 2600,
        });
      },
    });
  }

  viewVersion(version: NoteVersion): void {
    this.selectedVersion = version;
  }

  closePreview(): void {
    this.selectedVersion = null;
  }

  restoreVersion(version: NoteVersion): void {
    Swal.fire({
      title: 'Restore this version?',
      text: `This will restore version ${version.versionNumber}. The current version will be saved in history.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#315d48',
      cancelButtonColor: '#64736a',
      confirmButtonText: 'Restore version',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (!result.isConfirmed || !this.noteId) return;

      this.versionService.restoreVersion(this.noteId, version.versionNumber).subscribe({
        next: () => {
          this.versionRestored.emit();
          this.close.emit();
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
            title: 'Could not restore version',
            icon: 'error',
            confirmButtonColor: '#315d48',
          });
        },
      });
    });
  }

  formatDate(date: string | undefined): string {
    if (!date) return '';
    return new Date(date).toLocaleString();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
