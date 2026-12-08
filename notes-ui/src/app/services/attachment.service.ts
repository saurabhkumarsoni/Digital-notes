import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Attachment } from '../models/note.model';

@Injectable({
  providedIn: 'root',
})
export class AttachmentService {
  private get apiUrl() { return `${environment.apiUrl}/api`; }

  constructor(private http: HttpClient) {}

  uploadAttachments(noteId: string, files: File[]): Observable<HttpEvent<{ success: boolean; data: Attachment[] }>> {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    return this.http.post<{ success: boolean; data: Attachment[] }>(
      `${this.apiUrl}/notes/${noteId}/attachments`,
      formData,
      {
        reportProgress: true,
        observe: 'events'
      }
    );
  }

  getAttachments(noteId: string): Observable<{ success: boolean; data: Attachment[] }> {
    return this.http.get<{ success: boolean; data: Attachment[] }>(`${this.apiUrl}/notes/${noteId}/attachments`);
  }

  downloadAttachment(attachmentId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/attachments/${attachmentId}`, {
      responseType: 'blob'
    });
  }

  deleteAttachment(attachmentId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/attachments/${attachmentId}`);
  }

  getDownloadUrl(attachmentId: string): string {
    return `${this.apiUrl}/attachments/${attachmentId}`;
  }
}
