import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EncryptionService } from '../../services/encryption.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-encryption-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ isEncrypted ? 'Decrypt Note' : 'Encrypt Note' }}</h3>
          <button class="close-btn" (click)="closeModal()">&times;</button>
        </div>

        <div class="modal-body">
          <div *ngIf="!isEncrypted">
            <!-- Encrypt form -->
            <div class="form-group">
              <label>Password</label>
              <input
                type="password"
                [(ngModel)]="password"
                placeholder="Enter encryption password"
                class="form-control"
                (keyup.enter)="encryptNote()"
              />
            </div>
            <div class="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                [(ngModel)]="confirmPassword"
                placeholder="Confirm password"
                class="form-control"
                (keyup.enter)="encryptNote()"
              />
            </div>
            <div class="form-group">
              <label>Hint (Optional)</label>
              <input
                type="text"
                [(ngModel)]="hint"
                placeholder="Password hint"
                class="form-control"
              />
            </div>
            <div class="alert alert-info">
              <strong>⚠️ Important:</strong> If you lose your password, there is no way to recover your note.
              Make sure to remember it or store it securely.
            </div>
            <div class="modal-actions">
              <button (click)="encryptNote()" class="btn btn-primary" [disabled]="isLoading">
                {{ isLoading ? 'Encrypting...' : '🔒 Encrypt Note' }}
              </button>
              <button (click)="closeModal()" class="btn btn-secondary">Cancel</button>
            </div>
          </div>

          <div *ngIf="isEncrypted">
            <!-- Decrypt form -->
            <div class="form-group" *ngIf="encryptionHint">
              <div class="hint-box">
                <strong>Hint:</strong> {{ encryptionHint }}
              </div>
            </div>
            <div class="form-group">
              <label>Password</label>
              <input
                type="password"
                [(ngModel)]="password"
                placeholder="Enter decryption password"
                class="form-control"
                (keyup.enter)="decryptNote()"
              />
            </div>
            <div class="modal-actions">
              <button (click)="decryptNote()" class="btn btn-primary" [disabled]="isLoading">
                {{ isLoading ? 'Decrypting...' : '🔓 Decrypt & View' }}
              </button>
              <button (click)="showChangePasswordForm()" class="btn btn-secondary">Change Password</button>
              <button (click)="permanentlyDecrypt()" class="btn btn-warning">Permanently Decrypt</button>
              <button (click)="closeModal()" class="btn btn-secondary">Cancel</button>
            </div>
          </div>

          <!-- Change password form -->
          <div *ngIf="showChangePassword">
            <hr />
            <h4>Change Password</h4>
            <div class="form-group">
              <label>Current Password</label>
              <input
                type="password"
                [(ngModel)]="currentPassword"
                placeholder="Current password"
                class="form-control"
              />
            </div>
            <div class="form-group">
              <label>New Password</label>
              <input
                type="password"
                [(ngModel)]="newPassword"
                placeholder="New password"
                class="form-control"
              />
            </div>
            <div class="form-group">
              <label>New Hint (Optional)</label>
              <input
                type="text"
                [(ngModel)]="newHint"
                placeholder="New password hint"
                class="form-control"
              />
            </div>
            <div class="modal-actions">
              <button (click)="changePassword()" class="btn btn-primary" [disabled]="isLoading">
                {{ isLoading ? 'Changing...' : 'Change Password' }}
              </button>
              <button (click)="showChangePassword = false" class="btn btn-secondary">Cancel</button>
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
      max-width: 500px;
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

    .form-group {
      margin-bottom: 1rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
      color: #374151;
    }

    .form-control {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      font-size: 0.875rem;
    }

    .alert {
      padding: 1rem;
      border-radius: 4px;
      margin-bottom: 1rem;
      font-size: 0.875rem;
    }

    .alert-info {
      background-color: #dbeafe;
      color: #1e40af;
      border: 1px solid #bfdbfe;
    }

    .hint-box {
      padding: 0.75rem;
      background: #fef3c7;
      border: 1px solid #fcd34d;
      border-radius: 4px;
      color: #92400e;
    }

    .modal-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-top: 1.5rem;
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

    .btn-warning {
      background-color: #f59e0b;
      color: white;
    }

    .btn-warning:hover {
      background-color: #d97706;
    }

    h4 {
      margin: 1rem 0;
      font-size: 1.1rem;
      font-weight: 600;
    }

    hr {
      margin: 1.5rem 0;
      border: none;
      border-top: 1px solid #e5e7eb;
    }
  `]
})
export class EncryptionDialog {
  @Input() noteId!: string;
  @Input() isEncrypted = false;
  @Input() encryptionHint: string | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() success = new EventEmitter<any>();

  password = '';
  confirmPassword = '';
  hint = '';
  currentPassword = '';
  newPassword = '';
  newHint = '';
  showChangePassword = false;
  isLoading = false;

  constructor(private encryptionService: EncryptionService) {}

  encryptNote(): void {
    if (!this.password) {
      Swal.fire('Error', 'Please enter a password', 'error');
      return;
    }

    if (this.password !== this.confirmPassword) {
      Swal.fire('Error', 'Passwords do not match', 'error');
      return;
    }

    if (this.password.length < 8) {
      Swal.fire('Error', 'Password must be at least 8 characters', 'error');
      return;
    }

    this.isLoading = true;
    this.encryptionService.encryptNote(this.noteId, this.password, this.hint || undefined).subscribe({
      next: (response) => {
        this.isLoading = false;
        Swal.fire('Success', '🔒 Note encrypted successfully', 'success');
        this.success.emit(response.data);
        this.closeModal();
      },
      error: (error) => {
        this.isLoading = false;
        Swal.fire('Error', error.error?.message || 'Failed to encrypt note', 'error');
      }
    });
  }

  decryptNote(): void {
    if (!this.password) {
      Swal.fire('Error', 'Please enter the password', 'error');
      return;
    }

    this.isLoading = true;
    this.encryptionService.decryptNote(this.noteId, this.password).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.success.emit(response.data);
        this.closeModal();
      },
      error: (error) => {
        this.isLoading = false;
        Swal.fire('Error', error.error?.message || 'Invalid password', 'error');
      }
    });
  }

  showChangePasswordForm(): void {
    this.showChangePassword = true;
  }

  changePassword(): void {
    if (!this.currentPassword || !this.newPassword) {
      Swal.fire('Error', 'Please fill in all fields', 'error');
      return;
    }

    if (this.newPassword.length < 8) {
      Swal.fire('Error', 'New password must be at least 8 characters', 'error');
      return;
    }

    this.isLoading = true;
    this.encryptionService.changePassword(
      this.noteId,
      this.currentPassword,
      this.newPassword,
      this.newHint || undefined
    ).subscribe({
      next: () => {
        this.isLoading = false;
        Swal.fire('Success', 'Password changed successfully', 'success');
        this.showChangePassword = false;
        this.currentPassword = '';
        this.newPassword = '';
        this.newHint = '';
      },
      error: (error) => {
        this.isLoading = false;
        Swal.fire('Error', error.error?.message || 'Failed to change password', 'error');
      }
    });
  }

  permanentlyDecrypt(): void {
    Swal.fire({
      title: 'Permanently Decrypt?',
      text: 'This will remove encryption from this note. This action cannot be undone.',
      icon: 'warning',
      input: 'password',
      inputPlaceholder: 'Enter password to confirm',
      showCancelButton: true,
      confirmButtonText: 'Decrypt',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#f59e0b'
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.isLoading = true;
        this.encryptionService.permanentlyDecrypt(this.noteId, result.value).subscribe({
          next: () => {
            this.isLoading = false;
            Swal.fire('Success', 'Note permanently decrypted', 'success');
            this.success.emit({ decrypted: true });
            this.closeModal();
          },
          error: (error) => {
            this.isLoading = false;
            Swal.fire('Error', error.error?.message || 'Failed to decrypt note', 'error');
          }
        });
      }
    });
  }

  closeModal(): void {
    this.close.emit();
  }
}
