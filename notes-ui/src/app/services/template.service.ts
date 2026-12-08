import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Template {
  _id?: string;
  name: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
  variables: TemplateVariable[];
  isPublic: boolean;
  usageCount?: number;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TemplateVariable {
  name: string;
  placeholder: string;
  defaultValue?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TemplateService {
  private get apiUrl() { return `${environment.apiUrl}/api/templates`; }

  constructor(private http: HttpClient) {}

  createTemplate(template: Template): Observable<{ success: boolean; data: Template }> {
    return this.http.post<{ success: boolean; data: Template }>(this.apiUrl, template);
  }

  getTemplates(category?: string, search?: string): Observable<{ success: boolean; data: Template[] }> {
    let url = this.apiUrl;
    const params: string[] = [];

    if (category) params.push(`category=${category}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);

    if (params.length > 0) url += `?${params.join('&')}`;

    return this.http.get<{ success: boolean; data: Template[] }>(url);
  }

  getPopularTemplates(limit: number = 10): Observable<{ success: boolean; data: Template[] }> {
    return this.http.get<{ success: boolean; data: Template[] }>(
      `${this.apiUrl}/popular?limit=${limit}`
    );
  }

  getTemplateById(id: string): Observable<{ success: boolean; data: Template }> {
    return this.http.get<{ success: boolean; data: Template }>(`${this.apiUrl}/${id}`);
  }

  updateTemplate(id: string, template: Partial<Template>): Observable<{ success: boolean; data: Template }> {
    return this.http.put<{ success: boolean; data: Template }>(`${this.apiUrl}/${id}`, template);
  }

  deleteTemplate(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`);
  }

  saveNoteAsTemplate(noteId: string, templateData: Partial<Template>): Observable<{ success: boolean; data: Template }> {
    return this.http.post<{ success: boolean; data: Template }>(
      `${environment.apiUrl}/api/notes/${noteId}/save-as-template`,
      templateData
    );
  }

  createNoteFromTemplate(templateId: string, variables: Record<string, string>): Observable<{ success: boolean; data: any }> {
    return this.http.post<{ success: boolean; data: any }>(
      `${this.apiUrl}/${templateId}/create-note`,
      { variables }
    );
  }
}
