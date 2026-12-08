import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Folder } from '../models/note.model';

@Injectable({
  providedIn: 'root',
})
export class FolderService {
  private get apiUrl() { return `${environment.apiUrl}/api/folders`; }

  constructor(private http: HttpClient) {}

  getFolders(): Observable<{ success: boolean; data: Folder[] }> {
    return this.http.get<{ success: boolean; data: Folder[] }>(this.apiUrl);
  }

  createFolder(folder: { name: string; parentId?: string | null }): Observable<{ success: boolean; data: Folder }> {
    return this.http.post<{ success: boolean; data: Folder }>(this.apiUrl, folder);
  }

  updateFolder(id: string, folder: { name?: string; parentId?: string | null }): Observable<{ success: boolean; data: Folder }> {
    return this.http.put<{ success: boolean; data: Folder }>(`${this.apiUrl}/${id}`, folder);
  }

  deleteFolder(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`);
  }
}
