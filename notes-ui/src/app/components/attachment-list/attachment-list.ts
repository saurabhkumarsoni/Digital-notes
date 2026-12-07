import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpEventType } from '@angular/common/http';
import { AttachmentService } from '../../services/attachment.service';
import { Attachment } from '../../models/note.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-attachment-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './attachment-list.html',
  styleUrl: './attachment-list.css',
})
export class AttachmentList implements OnChanges {
  @Input() noteId: string | null = null;

  attachments: Attachment[] = [];
  isLoading = false;
  uploadProgress = 0;
  isUploading = false;

  constructor(private attachmentService: AttachmentService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['noteId'] && this.noteId) {
      this.loadAttachments();
    }
  }

  loadAttachments(): void {
    if (!this.noteId) return;

    this.isLoading = true;
    this.attachmentService.getAttachments(this.noteId).subscribe({
      next: (response) => {
        this.attachments = response.data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Could not load attachments',
          icon: 'error',
          showConfirmButton: false,
          timer: 2600,
        });
      },
    });
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0 || !this.noteId) return;

    const files = Array.from(input.files);
    this.uploadFiles(files);
    input.value = '';
  }

  uploadFiles(files: File[]): void {
    if (!this.noteId) return;

    this.isUploading = true;
    this.uploadProgress = 0;

    this.attachmentService.uploadAttachments(this.noteId, files).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.uploadProgress = Math.round((100 * event.loaded) / event.total);
        } else if (event.type === HttpEventType.Response) {
          this.isUploading = false;
          this.uploadProgress = 0;
          this.loadAttachments();
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Files uploaded',
            icon: 'success',
            showConfirmButton: false,
            timer: 1800,
          });
        }
      },
      error: (error) => {
        this.isUploading = false;
        this.uploadProgress = 0;
        Swal.fire({
          title: 'Upload failed',
          text: error.error?.message || 'Could not upload files.',
          icon: 'error',
          confirmButtonColor: '#315d48',
        });
      },
    });
  }

  downloadAttachment(attachment: Attachment): void {
    if (!attachment._id) return;

    this.attachmentService.downloadAttachment(attachment._id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = attachment.originalName;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => {
        Swal.fire({
          title: 'Download failed',
          icon: 'error',
          confirmButtonColor: '#315d48',
        });
      },
    });
  }

  deleteAttachment(attachment: Attachment): void {
    Swal.fire({
      title: 'Delete this attachment?',
      text: attachment.originalName,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b84e4e',
      cancelButtonColor: '#64736a',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (!result.isConfirmed || !attachment._id) return;

      this.attachmentService.deleteAttachment(attachment._id).subscribe({
        next: () => {
          this.loadAttachments();
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Attachment deleted',
            icon: 'success',
            showConfirmButton: false,
            timer: 1800,
          });
        },
        error: () => {
          Swal.fire({
            title: 'Could not delete attachment',
            icon: 'error',
            confirmButtonColor: '#315d48',
          });
        },
      });
    });
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  getFileIcon(mimeType: string): string {
    if (mimeType.startsWith('image/')) return '🖼️';
    if (mimeType.startsWith('video/')) return '🎥';
    if (mimeType.startsWith('audio/')) return '🎵';
    if (mimeType.includes('pdf')) return '📄';
    if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
    if (mimeType.includes('sheet') || mimeType.includes('excel')) return '📊';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return '📽️';
    if (mimeType.includes('zip') || mimeType.includes('compressed')) return '📦';
    return '📎';
  }
}
