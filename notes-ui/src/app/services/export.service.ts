import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ExportJob {
  _id: string;
  userId: string;
  noteIds: string[];
  format: 'pdf' | 'html' | 'markdown' | 'zip';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  filePath: string | null;
  error: string | null;
  createdAt: string;
  completedAt: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  private get apiUrl() { return `${environment.apiUrl}/api/exports`; }

  constructor(private http: HttpClient) {}

  createExport(noteIds: string[], format: 'pdf' | 'html' | 'markdown' | 'zip'): Observable<{ success: boolean; data: ExportJob }> {
    return this.http.post<{ success: boolean; data: ExportJob }>(this.apiUrl, { noteIds, format });
  }

  getExports(): Observable<{ success: boolean; data: ExportJob[] }> {
    return this.http.get<{ success: boolean; data: ExportJob[] }>(this.apiUrl);
  }

  getExportJob(jobId: string): Observable<{ success: boolean; data: ExportJob }> {
    return this.http.get<{ success: boolean; data: ExportJob }>(`${this.apiUrl}/${jobId}`);
  }

  downloadExport(jobId: string): string {
    return `${this.apiUrl}/${jobId}/download`;
  }
}
