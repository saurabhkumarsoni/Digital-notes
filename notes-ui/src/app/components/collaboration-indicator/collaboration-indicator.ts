import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CollaborationService, User } from '../../services/collaboration.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-collaboration-indicator',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="collaboration-panel" *ngIf="isConnected">
      <div class="connection-status">
        <span class="status-dot" [class.connected]="isConnected"></span>
        <span class="status-text">{{ isConnected ? 'Live' : 'Offline' }}</span>
      </div>

      <div class="active-users" *ngIf="activeUsers.length > 0">
        <div class="users-header">
          <span>👥 {{ activeUsers.length }} {{ activeUsers.length === 1 ? 'user' : 'users' }} editing</span>
        </div>
        <div class="users-list">
          <div *ngFor="let user of activeUsers" class="user-item">
            <div class="user-avatar" [style.background-color]="getUserColor(user.userId)">
              {{ getUserInitials(user.userName) }}
            </div>
            <span class="user-name">{{ user.userName }}</span>
          </div>
        </div>
      </div>

      <div class="cursor-indicators">
        <div
          *ngFor="let cursor of remoteCursors"
          class="remote-cursor"
          [style.background-color]="getUserColor(cursor.userId)"
          [style.top.px]="cursor.y"
          [style.left.px]="cursor.x"
        >
          <div class="cursor-label">{{ cursor.userName }}</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .collaboration-panel {
      position: fixed;
      top: 70px;
      right: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      padding: 0.75rem;
      min-width: 200px;
      z-index: 100;
    }

    .connection-status {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid #e5e7eb;
      margin-bottom: 0.75rem;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #ef4444;
      animation: pulse 2s infinite;
    }

    .status-dot.connected {
      background: #10b981;
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.5;
      }
    }

    .status-text {
      font-size: 0.875rem;
      font-weight: 500;
      color: #374151;
    }

    .active-users {
      margin-top: 0.75rem;
    }

    .users-header {
      font-size: 0.75rem;
      font-weight: 600;
      color: #6b7280;
      margin-bottom: 0.5rem;
      text-transform: uppercase;
    }

    .users-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .user-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .user-avatar {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.625rem;
      font-weight: 600;
      color: white;
    }

    .user-name {
      font-size: 0.875rem;
      color: #374151;
    }

    .cursor-indicators {
      position: relative;
    }

    .remote-cursor {
      position: absolute;
      width: 2px;
      height: 20px;
      pointer-events: none;
      transition: all 0.1s ease;
      z-index: 1000;
    }

    .cursor-label {
      position: absolute;
      top: -20px;
      left: 2px;
      padding: 2px 6px;
      background: inherit;
      color: white;
      font-size: 0.75rem;
      border-radius: 4px;
      white-space: nowrap;
      font-weight: 500;
    }
  `]
})
export class CollaborationIndicator implements OnInit, OnDestroy {
  @Input() noteId: string | null = null;

  isConnected = false;
  activeUsers: User[] = [];
  remoteCursors: Array<{ userId: string; userName: string; x: number; y: number }> = [];

  private destroy$ = new Subject<void>();
  private userColors: Map<string, string> = new Map();

  constructor(private collaborationService: CollaborationService) {}

  ngOnInit(): void {
    this.setupCollaborationListeners();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupCollaborationListeners(): void {
    this.collaborationService.connected$
      .pipe(takeUntil(this.destroy$))
      .subscribe((connected) => {
        this.isConnected = connected;
      });

    this.collaborationService.userJoined$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (!this.activeUsers.find(u => u.userId === user.userId)) {
          this.activeUsers.push(user);
        }
      });

    this.collaborationService.userLeft$
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.activeUsers = this.activeUsers.filter(u => u.userId !== data.userId);
        this.remoteCursors = this.remoteCursors.filter(c => c.userId !== data.userId);
      });

    this.collaborationService.activeUsers$
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.activeUsers = data.users;
      });

    this.collaborationService.cursorMoved$
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        const user = this.activeUsers.find(u => u.userId === data.userId);
        if (user) {
          const cursorIndex = this.remoteCursors.findIndex(c => c.userId === data.userId);
          const cursor = {
            userId: data.userId,
            userName: user.userName,
            x: data.position % 100, // Simple position mapping
            y: Math.floor(data.position / 100)
          };

          if (cursorIndex !== -1) {
            this.remoteCursors[cursorIndex] = cursor;
          } else {
            this.remoteCursors.push(cursor);
          }
        }
      });
  }

  getUserColor(userId: string): string {
    if (!this.userColors.has(userId)) {
      const colors = [
        '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
        '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'
      ];
      const index = this.userColors.size % colors.length;
      this.userColors.set(userId, colors[index]);
    }
    return this.userColors.get(userId)!;
  }

  getUserInitials(userName: string): string {
    return userName
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
}
