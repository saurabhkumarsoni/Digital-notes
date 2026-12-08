import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExportService, ExportJob } from '../../services/export.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-export-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Export Notes</h3>
          <button class="close-btn" (click)="closeModal()">&times;</button>
        </div>

        <div class="modal-body">
          <div class="export-info">
            <p>Export {{ selectedNoteIds.length }} note(s) to your preferred format.</p>
          </div>

          <div class="format-selection">
            <h4>Select Export Format</h4>
            <div class="format-grid">
              <div
                *ngFor="let fmt of formats"
                (click)="selectedFormat = fmt.value"
                [class.selected]="selectedFormat === fmt.value"
                class="format-card"
              >
                <div class="format-icon">{{ fmt.icon }}</div>
                <div class="format-name">{{ fmt.name }}</div>
                <div class="format-desc">{{ fmt.description }}</div>
              </div>
            </div>
          </div>

          <div class="modal-actions">
            <button (click)="startExport()" class="btn btn-primary" [disabled]="isExporting">
              {{ isExporting ? 'Processing...' : '📥 Export' }}
            </button>
            <button (click)="closeModal()" class="btn btn-secondary">Cancel</button>
          </div>

          <!-- Export history -->
          <div class="export-history" *ngIf="exportJobs.length > 0">
            <h4>Recent Exports</h4>
            <div class="jobs-list">
              <div *ngFor="let job of exportJobs" class="job-item">
                <div class="job-info">
                  <span class="job-format">{{ job.format.toUpperCase() }}</span>
                  <span class="job-status" [class]="'status-' + job.status">
                    {{ job.status }}
                  </span>
                </div>
                <div class="job-actions">
                  <button
                    *ngIf="job.status === 'completed'"
                    (click)="downloadExport(job)"
                    class="btn btn-sm btn-primary"
                  >
                    Download
                  </button>
                  <button
                    *ngIf="job.status === 'processing'"
                    (click)="checkJobStatus(job)"
                    class="btn btn-sm btn-secondary"
                  >
                    Check Status
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      width: 90%;
      max-width: 600px;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .modal-header h3 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #6b7280;
    }

    .modal-body {
      padding: 1.5rem;
    }

    .export-info {
      margin-bottom: 1.5rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 4px;
    }

    .export-info p {
      margin: 0;
      color: #374151;
    }

    .format-selection h4 {
      margin: 0 0 1rem 0;
      font-size: 1rem;
      font-weight: 600;
    }

    .format-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .format-card {
      padding: 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      cursor: pointer;
      text-align: center;
      transition: all 0.2s;
    }

    .format-card:hover {
      border-color: #3b82f6;
      background: #eff6ff;
    }

    .format-card.selected {
      border-color: #3b82f6;
      background: #dbeafe;
    }

    .format-icon {
      font-size: 2rem;
      margin-bottom: 0.5rem;
    }

    .format-name {
      font-weight: 600;
      margin-bottom: 0.25rem;
      color: #111827;
    }

    .format-desc {
      font-size: 0.75rem;
      color: #6b7280;
    }

    .modal-actions {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
    }

    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      transition: background-color 0.2s;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-primary {
      background-color: #3b82f6;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #2563eb;
    }

    .btn-secondary {
      background-color: #6b7280;
      color: white;
    }

    .btn-secondary:hover {
      background-color: #4b5563;
    }

    .btn-sm {
      padding: 0.25rem 0.75rem;
      font-size: 0.75rem;
    }

    .export-history {
      border-top: 1px solid #e5e7eb;
      padding-top: 1.5rem;
    }

    .export-history h4 {
      margin: 0 0 1rem 0;
      font-size: 1rem;
      font-weight: 600;
    }

    .jobs-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .job-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: #f9fafb;
      border-radius: 4px;
    }

    .job-info {
      display: flex;
      gap: 0.75rem;
      align-items: center;
    }

    .job-format {
      font-weight: 600;
      color: #374151;
    }

    .job-status {
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .status-pending {
      background: #fef3c7;
      color: #92400e;
    }

    .status-processing {
      background: #dbeafe;
      color: #1e40af;
    }

    .status-completed {
      background: #d1fae5;
      color: #065f46;
    }

    .status-failed {
      background: #fee2e2;
      color: #991b1b;
    }

    .job-actions {
      display: flex;
      gap: 0.5rem;
    }
  `]
})
export class ExportDialog {
  @Input() selectedNoteIds: string[] = [];
  @Output() close = new EventEmitter<void>();

  selectedFormat: 'pdf' | 'html' | 'markdown' | 'zip' = 'pdf';
  isExporting = false;
  exportJobs: ExportJob[] = [];

  formats = [
    {
      value: 'pdf' as const,
      name: 'PDF',
      icon: '📄',
      description: 'Professional PDF document'
    },
    {
      value: 'html' as const,
      name: 'HTML',
      icon: '🌐',
      description: 'Styled web page'
    },
    {
      value: 'markdown' as const,
      name: 'Markdown',
      icon: '📝',
      description: 'Plain text format'
    },
    {
      value: 'zip' as const,
      name: 'ZIP',
      icon: '📦',
      description: 'Multiple files archive'
    }
  ];

  constructor(private exportService: ExportService) {
    this.loadExportHistory();
  }

  loadExportHistory(): void {
    this.exportService.getExports().subscribe({
      next: (response) => {
        this.exportJobs = response.data.slice(0, 5); // Show last 5
      },
      error: (error) => {
        console.error('Failed to load export history:', error);
      }
    });
  }

  startExport(): void {
    if (this.selectedNoteIds.length === 0) {
      Swal.fire('Error', 'No notes selected for export', 'error');
      return;
    }

    this.isExporting = true;
    this.exportService.createExport(this.selectedNoteIds, this.selectedFormat).subscribe({
      next: (response) => {
        this.isExporting = false;
        this.exportJobs.unshift(response.data);

        Swal.fire({
          title: 'Export Started',
          text: 'Your export is being processed. You can download it when ready.',
          icon: 'info',
          timer: 3000
        });

        // Poll for completion
        this.pollJobStatus(response.data._id);
      },
      error: (error) => {
        this.isExporting = false;
        Swal.fire('Error', error.error?.message || 'Failed to start export', 'error');
      }
    });
  }

  pollJobStatus(jobId: string): void {
    const interval = setInterval(() => {
      this.exportService.getExportJob(jobId).subscribe({
        next: (response) => {
          const job = response.data;
          const index = this.exportJobs.findIndex(j => j._id === jobId);
          if (index !== -1) {
            this.exportJobs[index] = job;
          }

          if (job.status === 'completed') {
            clearInterval(interval);
            Swal.fire({
              title: 'Export Ready!',
              text: 'Your export is ready to download',
              icon: 'success',
              confirmButtonText: 'Download'
            }).then((result) => {
              if (result.isConfirmed) {
                this.downloadExport(job);
              }
            });
          } else if (job.status === 'failed') {
            clearInterval(interval);
            Swal.fire('Export Failed', job.error || 'Unknown error', 'error');
          }
        },
        error: (error) => {
          clearInterval(interval);
          console.error('Failed to check job status:', error);
        }
      });
    }, 3000); // Poll every 3 seconds
  }

  checkJobStatus(job: ExportJob): void {
    this.exportService.getExportJob(job._id).subscribe({
      next: (response) => {
        const index = this.exportJobs.findIndex(j => j._id === job._id);
        if (index !== -1) {
          this.exportJobs[index] = response.data;
        }
        Swal.fire('Status', `Export is ${response.data.status}`, 'info');
      },
      error: (error) => {
        Swal.fire('Error', 'Failed to check status', 'error');
      }
    });
  }

  downloadExport(job: ExportJob): void {
    const downloadUrl = this.exportService.downloadExport(job._id);
    window.open(downloadUrl, '_blank');
  }

  closeModal(): void {
    this.close.emit();
  }
}
