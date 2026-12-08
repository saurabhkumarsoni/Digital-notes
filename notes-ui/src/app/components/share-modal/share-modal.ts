import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharingService, SharedNote, PublicLink } from '../../services/sharing.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-share-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Share Note</h3>
          <button class="close-btn" (click)="closeModal()">&times;</button>
        </div>

        <div class="modal-body">
          <!-- Share with specific user -->
          <div class="share-section">
            <h4>Share with User</h4>
            <div class="share-form">
              <input
                type="email"
                [(ngModel)]="shareEmail"
                placeholder="Enter email address"
                class="form-control"
              />
              <select [(ngModel)]="sharePermission" class="form-control">
                <option value="view">View Only</option>
                <option value="comment">Comment</option>
                <option value="edit">Edit</option>
                <option value="admin">Admin</option>
              </select>
              <button (click)="shareWithUser()" class="btn btn-primary">Share</button>
            </div>
          </div>

          <!-- Existing shares -->
          <div class="share-section" *ngIf="shares.length > 0">
            <h4>Shared With</h4>
            <div class="shares-list">
              <div *ngFor="let share of shares" class="share-item">
                <div class="share-info">
                  <strong>{{ share.sharedWithUserId }}</strong>
                  <span class="permission-badge">{{ share.permission }}</span>
                </div>
                <div class="share-actions">
                  <select
                    [(ngModel)]="share.permission"
                    (change)="updateSharePermission(share)"
                    class="form-control-sm"
                  >
                    <option value="view">View</option>
                    <option value="comment">Comment</option>
                    <option value="edit">Edit</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button (click)="revokeShare(share)" class="btn btn-sm btn-danger">Revoke</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Public link -->
          <div class="share-section">
            <h4>Public Link</h4>
            <div *ngIf="!publicLink" class="public-link-form">
              <input
                type="password"
                [(ngModel)]="publicPassword"
                placeholder="Optional password"
                class="form-control"
              />
              <button (click)="createPublicLink()" class="btn btn-secondary">Create Public Link</button>
            </div>
            <div *ngIf="publicLink" class="public-link-display">
              <div class="link-url">
                <input
                  type="text"
                  [value]="getPublicUrl()"
                  readonly
                  class="form-control"
                />
                <button (click)="copyPublicLink()" class="btn btn-sm btn-primary">Copy</button>
              </div>
              <div class="link-info">
                <span>Views: {{ publicLink.viewCount }}</span>
                <span *ngIf="publicLink.password">🔒 Password protected</span>
              </div>
              <button (click)="revokePublicLink()" class="btn btn-sm btn-danger">Revoke Link</button>
            </div>
          </div>

          <!-- Activity log -->
          <div class="share-section" *ngIf="showActivityLog">
            <h4>Activity Log</h4>
            <div class="activity-list">
              <div *ngFor="let activity of activities" class="activity-item">
                <span class="activity-action">{{ activity.action }}</span>
                <span class="activity-time">{{ formatTime(activity.timestamp) }}</span>
              </div>
            </div>
            <button (click)="loadMoreActivities()" class="btn btn-sm btn-link" *ngIf="hasMoreActivities">
              Load More
            </button>
          </div>
          <button (click)="toggleActivityLog()" class="btn btn-sm btn-link">
            {{ showActivityLog ? 'Hide' : 'Show' }} Activity Log
          </button>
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

    .share-section {
      margin-bottom: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .share-section:last-child {
      border-bottom: none;
    }

    .share-section h4 {
      margin: 0 0 1rem 0;
      font-size: 1rem;
      font-weight: 600;
      color: #374151;
    }

    .share-form {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .form-control, .form-control-sm {
      padding: 0.5rem;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      font-size: 0.875rem;
    }

    .form-control {
      flex: 1;
      min-width: 200px;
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

    .btn-primary {
      background-color: #3b82f6;
      color: white;
    }

    .btn-primary:hover {
      background-color: #2563eb;
    }

    .btn-secondary {
      background-color: #6b7280;
      color: white;
    }

    .btn-secondary:hover {
      background-color: #4b5563;
    }

    .btn-danger {
      background-color: #ef4444;
      color: white;
    }

    .btn-danger:hover {
      background-color: #dc2626;
    }

    .btn-sm {
      padding: 0.25rem 0.75rem;
      font-size: 0.75rem;
    }

    .btn-link {
      background: none;
      color: #3b82f6;
      text-decoration: underline;
    }

    .shares-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .share-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: #f9fafb;
      border-radius: 4px;
    }

    .share-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .permission-badge {
      padding: 0.25rem 0.5rem;
      background: #dbeafe;
      color: #1e40af;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .share-actions {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .public-link-form, .public-link-display {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .link-url {
      display: flex;
      gap: 0.5rem;
    }

    .link-info {
      display: flex;
      gap: 1rem;
      font-size: 0.875rem;
      color: #6b7280;
    }

    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-height: 200px;
      overflow-y: auto;
    }

    .activity-item {
      display: flex;
      justify-content: space-between;
      padding: 0.5rem;
      background: #f9fafb;
      border-radius: 4px;
      font-size: 0.875rem;
    }

    .activity-action {
      font-weight: 500;
      color: #374151;
    }

    .activity-time {
      color: #6b7280;
    }
  `]
})
export class ShareModal implements OnInit {
  @Input() noteId!: string;
  @Output() close = new EventEmitter<void>();

  shareEmail = '';
  sharePermission = 'view';
  publicPassword = '';
  shares: SharedNote[] = [];
  publicLink: PublicLink | null = null;
  activities: any[] = [];
  showActivityLog = false;
  activityPage = 1;
  hasMoreActivities = false;

  constructor(private sharingService: SharingService) {}

  ngOnInit(): void {
    this.loadShares();
  }

  loadShares(): void {
    this.sharingService.getNoteShares(this.noteId).subscribe({
      next: (response) => {
        this.shares = response.data;
      },
      error: (error) => {
        console.error('Failed to load shares:', error);
      }
    });
  }

  shareWithUser(): void {
    if (!this.shareEmail) {
      Swal.fire('Error', 'Please enter an email address', 'error');
      return;
    }

    this.sharingService.shareNote(this.noteId, this.shareEmail, this.sharePermission).subscribe({
      next: (response) => {
        Swal.fire('Success', 'Note shared successfully', 'success');
        this.shares.push(response.data);
        this.shareEmail = '';
      },
      error: (error) => {
        Swal.fire('Error', error.error?.message || 'Failed to share note', 'error');
      }
    });
  }

  updateSharePermission(share: SharedNote): void {
    this.sharingService.updateShare(share._id, share.permission).subscribe({
      next: () => {
        Swal.fire('Success', 'Permission updated', 'success');
      },
      error: (error) => {
        Swal.fire('Error', 'Failed to update permission', 'error');
        this.loadShares();
      }
    });
  }

  revokeShare(share: SharedNote): void {
    Swal.fire({
      title: 'Revoke Access?',
      text: 'This user will no longer have access to this note',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Revoke',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.sharingService.revokeShare(share._id).subscribe({
          next: () => {
            Swal.fire('Success', 'Access revoked', 'success');
            this.shares = this.shares.filter(s => s._id !== share._id);
          },
          error: (error) => {
            Swal.fire('Error', 'Failed to revoke access', 'error');
          }
        });
      }
    });
  }

  createPublicLink(): void {
    this.sharingService.createPublicLink(this.noteId, this.publicPassword || undefined).subscribe({
      next: (response) => {
        this.publicLink = response.data;
        Swal.fire('Success', 'Public link created', 'success');
        this.publicPassword = '';
      },
      error: (error) => {
        Swal.fire('Error', 'Failed to create public link', 'error');
      }
    });
  }

  revokePublicLink(): void {
    Swal.fire({
      title: 'Revoke Public Link?',
      text: 'The link will stop working for everyone',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Revoke',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.sharingService.revokePublicLink(this.noteId).subscribe({
          next: () => {
            this.publicLink = null;
            Swal.fire('Success', 'Public link revoked', 'success');
          },
          error: (error) => {
            Swal.fire('Error', 'Failed to revoke link', 'error');
          }
        });
      }
    });
  }

  getPublicUrl(): string {
    return `${window.location.origin}/public/${this.publicLink?.publicId}`;
  }

  copyPublicLink(): void {
    navigator.clipboard.writeText(this.getPublicUrl()).then(() => {
      Swal.fire({
        icon: 'success',
        title: 'Copied!',
        text: 'Link copied to clipboard',
        timer: 1500,
        showConfirmButton: false
      });
    });
  }

  toggleActivityLog(): void {
    this.showActivityLog = !this.showActivityLog;
    if (this.showActivityLog && this.activities.length === 0) {
      this.loadActivities();
    }
  }

  loadActivities(): void {
    this.sharingService.getActivityLog(this.noteId, this.activityPage, 20).subscribe({
      next: (response) => {
        this.activities = response.data;
        this.hasMoreActivities = this.activityPage < response.totalPages;
      },
      error: (error) => {
        console.error('Failed to load activity log:', error);
      }
    });
  }

  loadMoreActivities(): void {
    this.activityPage++;
    this.loadActivities();
  }

  formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  }

  closeModal(): void {
    this.close.emit();
  }
}
