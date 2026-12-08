import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NoteVersion } from '../models/note.model';

@Injectable({
  providedIn: 'root',
})
export class VersionService {
  private get apiUrl() { return `${environment.apiUrl}/api/notes`; }

  constructor(private http: HttpClient) {}

  getVersions(noteId: string): Observable<{ success: boolean; data: NoteVersion[] }> {
    return this.http.get<{ success: boolean; data: NoteVersion[] }>(`${this.apiUrl}/${noteId}/versions`);
  }

  getVersion(noteId: string, versionNumber: number): Observable<{ success: boolean; data: NoteVersion }> {
    return this.http.get<{ success: boolean; data: NoteVersion }>(`${this.apiUrl}/${noteId}/versions/${versionNumber}`);
  }

  restoreVersion(noteId: string, versionNumber: number): Observable<{ success: boolean; data: NoteVersion }> {
    return this.http.post<{ success: boolean; data: NoteVersion }>(
      `${this.apiUrl}/${noteId}/versions/${versionNumber}/restore`,
      {}
    );
  }
}
