import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SearchResult {
  _id: string;
  name: string;
  content: string;
  category: string;
  priority: string;
  tags: string[];
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
  score?: number;
}

export interface SearchResponse {
  success: boolean;
  data: SearchResult[];
  total: number;
  page: number;
  totalPages: number;
  searchTime: string;
}

export interface SearchSuggestion {
  text: string;
  type: 'note' | 'tag' | 'category';
}

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private get apiUrl() { return `${environment.apiUrl}/api/search`; }

  constructor(private http: HttpClient) {}

  search(params: {
    q: string;
    category?: string;
    priority?: string;
    tags?: string[];
    folderId?: string;
    fromDate?: string;
    toDate?: string;
    page?: number;
    limit?: number;
  }): Observable<SearchResponse> {
    let url = `${this.apiUrl}?q=${encodeURIComponent(params.q)}`;

    if (params.category) url += `&category=${params.category}`;
    if (params.priority) url += `&priority=${params.priority}`;
    if (params.tags && params.tags.length > 0) url += `&tags=${params.tags.join(',')}`;
    if (params.folderId) url += `&folderId=${params.folderId}`;
    if (params.fromDate) url += `&fromDate=${params.fromDate}`;
    if (params.toDate) url += `&toDate=${params.toDate}`;
    if (params.page) url += `&page=${params.page}`;
    if (params.limit) url += `&limit=${params.limit}`;

    return this.http.get<SearchResponse>(url);
  }

  getSuggestions(query: string, limit: number = 10): Observable<{ success: boolean; data: SearchSuggestion[] }> {
    return this.http.get<{ success: boolean; data: SearchSuggestion[] }>(
      `${this.apiUrl}/suggestions?q=${encodeURIComponent(query)}&limit=${limit}`
    );
  }
}
