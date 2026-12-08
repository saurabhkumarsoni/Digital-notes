import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tag } from '../models/note.model';

@Injectable({
  providedIn: 'root',
})
export class TagService {
  private get apiUrl() { return `${environment.apiUrl}/api/tags`; }

  constructor(private http: HttpClient) {}

  getTags(): Observable<{ success: boolean; data: Tag[] }> {
    return this.http.get<{ success: boolean; data: Tag[] }>(this.apiUrl);
  }

  createTag(tag: { name: string; color: string }): Observable<{ success: boolean; data: Tag }> {
    return this.http.post<{ success: boolean; data: Tag }>(this.apiUrl, tag);
  }

  updateTag(id: string, tag: { name?: string; color?: string }): Observable<{ success: boolean; data: Tag }> {
    return this.http.put<{ success: boolean; data: Tag }>(`${this.apiUrl}/${id}`, tag);
  }

  deleteTag(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`);
  }
}
