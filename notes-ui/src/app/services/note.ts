import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Note } from '../models/note.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NoteService {
  private get apiUrl() { return `${environment.apiUrl}/api/notes`; }

  constructor(private http: HttpClient) {}

  getNotes(
    page: number = 1,
    limit: number = 6,
    sortBy: string = 'createdAt',
    order: string = 'desc',
    view: string = 'all',
    tags?: string[],
    folderId?: string | null
  ): Observable<{ notes: Note[]; totalPages: number; total?: number }> {
    let url = `${this.apiUrl}?page=${page}&limit=${limit}&sortBy=${sortBy}&order=${order}&view=${view}`;

    if (tags && tags.length > 0) {
      url += `&tags=${tags.join(',')}`;
    }

    if (folderId !== undefined) {
      url += `&folderId=${folderId || 'null'}`;
    }

    return this.http.get<{ notes: Note[]; totalPages: number; total?: number }>(url);
  }

  getNoteById(id: string): Observable<Note> {
    return this.http.get<Note>(`${this.apiUrl}/${id}`);
  }

  addNote(note: Note): Observable<Note> {
    return this.http.post<Note>(this.apiUrl, note);
  }

  updateNote(id: string, note: Note): Observable<Note> {
    return this.http.put<Note>(`${this.apiUrl}/${id}`, note);
  }

  deleteNote(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  searchNotes(
    query: string,
    page: number = 1,
    limit: number = 6,
    sortBy: string = 'createdAt',
    order: string = 'desc',
    view: string = 'all'
  ): Observable<{ notes: Note[]; totalPages: number; total?: number }> {
    return this.http.get<{ notes: Note[]; totalPages: number; total?: number }>(
      `${this.apiUrl}/search?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}&sortBy=${sortBy}&order=${order}&view=${view}`
    );
  }

  // Phase 1: Auto-save functionality
  autoSaveNote(noteId: string | null, note: Partial<Note>): Observable<{ success: boolean; data: Note }> {
    return this.http.post<{ success: boolean; data: Note }>(`${this.apiUrl}/autosave`, {
      noteId,
      ...note
    });
  }

  publishDraft(noteId: string): Observable<{ success: boolean; data: Note }> {
    return this.http.post<{ success: boolean; data: Note }>(`${this.apiUrl}/${noteId}/publish`, {});
  }
}
