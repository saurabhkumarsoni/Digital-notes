import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SharedNote {
  _id: string;
  noteId: string;
  ownerId: string;
  sharedWithUserId: string;
  permission: 'view' | 'comment' | 'edit' | 'admin';
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicLink {
  publicId: string;
  noteId: string;
  createdBy: string;
  expiresAt: string | null;
  password: string | null;
  viewCount: number;
  createdAt: string;
}

export interface ActivityLog {
  _id: string;
  noteId: string;
  userId: string;
  action: string;
  details: any;
  timestamp: string;
}

@Injectable({
  providedIn: 'root',
})
export class SharingService {
  private get apiUrl() { return `${environment.apiUrl}/api`; }

  constructor(private http: HttpClient) {}

  shareNote(noteId: string, sharedWithEmail: string, permission: string): Observable<{ success: boolean; data: SharedNote }> {
    return this.http.post<{ success: boolean; data: SharedNote }>(
      `${this.apiUrl}/notes/${noteId}/share`,
      { sharedWithEmail, permission }
    );
  }

  getNoteShares(noteId: string): Observable<{ success: boolean; data: SharedNote[] }> {
    return this.http.get<{ success: boolean; data: SharedNote[] }>(
      `${this.apiUrl}/notes/${noteId}/shares`
    );
  }

  getSharedWithMe(): Observable<{ success: boolean; data: any[] }> {
    return this.http.get<{ success: boolean; data: any[] }>(
      `${this.apiUrl}/notes/shared-with-me`
    );
  }

  updateShare(shareId: string, permission: string): Observable<{ success: boolean; data: SharedNote }> {
    return this.http.put<{ success: boolean; data: SharedNote }>(
      `${this.apiUrl}/shares/${shareId}`,
      { permission }
    );
  }

  revokeShare(shareId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/shares/${shareId}`
    );
  }

  createPublicLink(noteId: string, password?: string, expiresAt?: string): Observable<{ success: boolean; data: PublicLink }> {
    return this.http.post<{ success: boolean; data: PublicLink }>(
      `${this.apiUrl}/notes/${noteId}/public-link`,
      { password, expiresAt }
    );
  }

  revokePublicLink(noteId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/notes/${noteId}/public-link`
    );
  }

  accessPublicNote(publicId: string, password?: string): Observable<{ success: boolean; data: any }> {
    return this.http.post<{ success: boolean; data: any }>(
      `${this.apiUrl}/public/${publicId}`,
      { password }
    );
  }

  getActivityLog(noteId: string, page: number = 1, limit: number = 50): Observable<{ success: boolean; data: ActivityLog[]; totalPages: number; currentPage: number }> {
    return this.http.get<{ success: boolean; data: ActivityLog[]; totalPages: number; currentPage: number }>(
      `${this.apiUrl}/notes/${noteId}/activity?page=${page}&limit=${limit}`
    );
  }
}
