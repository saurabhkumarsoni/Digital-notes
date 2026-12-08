import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EncryptedNote {
  _id: string;
  noteId: string;
  userId: string;
  encryptedContent: string;
  encryptionMetadata: {
    algorithm: 'aes-256-gcm';
    iv: string;
    salt: string;
    authTag?: string;
  };
  hint: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EncryptionInfo {
  _id: string;
  noteId: string;
  algorithm: string;
  hint: string | null;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class EncryptionService {
  private get apiUrl() { return `${environment.apiUrl}/api`; }

  constructor(private http: HttpClient) {}

  encryptNote(noteId: string, password: string, hint?: string): Observable<{ success: boolean; data: EncryptedNote }> {
    return this.http.post<{ success: boolean; data: EncryptedNote }>(
      `${this.apiUrl}/notes/${noteId}/encrypt`,
      { password, hint }
    );
  }

  decryptNote(noteId: string, password: string): Observable<{ success: boolean; data: { name: string; content: string; contentType: string } }> {
    return this.http.post<{ success: boolean; data: { name: string; content: string; contentType: string } }>(
      `${this.apiUrl}/notes/${noteId}/decrypt`,
      { password }
    );
  }

  getEncryptionInfo(noteId: string): Observable<{ success: boolean; data: EncryptionInfo }> {
    return this.http.get<{ success: boolean; data: EncryptionInfo }>(
      `${this.apiUrl}/notes/${noteId}/encryption-info`
    );
  }

  changePassword(noteId: string, currentPassword: string, newPassword: string, newHint?: string): Observable<{ success: boolean; data: EncryptedNote }> {
    return this.http.put<{ success: boolean; data: EncryptedNote }>(
      `${this.apiUrl}/notes/${noteId}/change-password`,
      { currentPassword, newPassword, newHint }
    );
  }

  permanentlyDecrypt(noteId: string, password: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/notes/${noteId}/encryption`,
      { body: { password } }
    );
  }

  getEncryptedNotes(): Observable<{ success: boolean; data: any[] }> {
    return this.http.get<{ success: boolean; data: any[] }>(
      `${this.apiUrl}/notes/encrypted`
    );
  }
}
