import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';

export interface EditOperation {
  noteId: string;
  position: number;
  insertText?: string;
  deleteCount?: number;
  timestamp: number;
}

export interface CursorUpdate {
  noteId: string;
  position: number;
  selection?: { start: number; end: number };
}

export interface User {
  userId: string;
  userName: string;
  socketId: string;
  cursorPosition?: number;
  selection?: { start: number; end: number };
}

@Injectable({
  providedIn: 'root',
})
export class CollaborationService {
  private socket: Socket | null = null;
  private currentNoteId: string | null = null;

  // Observables for real-time events
  public userJoined$ = new Subject<User>();
  public userLeft$ = new Subject<{ userId: string; socketId: string }>();
  public editApplied$ = new Subject<EditOperation & { userId: string; socketId: string }>();
  public cursorMoved$ = new Subject<{ userId: string; socketId: string; position: number }>();
  public selectionChanged$ = new Subject<{ userId: string; socketId: string; selection: { start: number; end: number } }>();
  public activeUsers$ = new Subject<{ users: User[] }>();
  public error$ = new Subject<{ message: string }>();
  public connected$ = new Subject<boolean>();

  constructor() {}

  connect(token: string): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(environment.apiUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('✅ Connected to collaboration server');
      this.connected$.next(true);
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Disconnected from collaboration server');
      this.connected$.next(false);
    });

    this.socket.on('user-joined', (data: User) => {
      this.userJoined$.next(data);
    });

    this.socket.on('user-left', (data: { userId: string; socketId: string }) => {
      this.userLeft$.next(data);
    });

    this.socket.on('edit-applied', (data: EditOperation & { userId: string; socketId: string }) => {
      this.editApplied$.next(data);
    });

    this.socket.on('cursor-moved', (data: { userId: string; socketId: string; position: number }) => {
      this.cursorMoved$.next(data);
    });

    this.socket.on('selection-changed', (data: { userId: string; socketId: string; selection: { start: number; end: number } }) => {
      this.selectionChanged$.next(data);
    });

    this.socket.on('active-users', (data: { users: User[] }) => {
      this.activeUsers$.next(data);
    });

    this.socket.on('error', (data: { message: string }) => {
      this.error$.next(data);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.currentNoteId = null;
    }
  }

  joinNote(noteId: string): void {
    if (!this.socket?.connected) {
      console.error('Socket not connected');
      return;
    }

    if (this.currentNoteId && this.currentNoteId !== noteId) {
      this.leaveNote(this.currentNoteId);
    }

    this.currentNoteId = noteId;
    this.socket.emit('join-note', noteId);
  }

  leaveNote(noteId: string): void {
    if (!this.socket?.connected) {
      return;
    }

    this.socket.emit('leave-note', noteId);
    this.currentNoteId = null;
  }

  sendEdit(operation: EditOperation): void {
    if (!this.socket?.connected) {
      return;
    }

    this.socket.emit('edit', operation);
  }

  sendCursorMove(update: CursorUpdate): void {
    if (!this.socket?.connected) {
      return;
    }

    this.socket.emit('cursor-move', update);
  }

  sendSelectionChange(update: CursorUpdate): void {
    if (!this.socket?.connected) {
      return;
    }

    this.socket.emit('selection-change', update);
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  getCurrentNoteId(): string | null {
    return this.currentNoteId;
  }
}
