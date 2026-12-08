import { environment } from '../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  userId: string;
  role: 'user' | 'admin';
}

export interface AdminNote {
  id: string;
  name: string;
  content: string;
  category: string;
  priority: string;
  color: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  updatedAt: string;
}

export interface AdminNotesPage {
  notes: AdminNote[];
  total: number;
  page: number;
  totalPages: number;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private get apiUrl() { return `${environment.apiUrl}/api/admin/users`; }

  constructor(private http: HttpClient) {}

  getUsers() {
    return this.http.get<AdminUser[]>(this.apiUrl);
  }

  updateRole(id: string, role: AdminUser['role']) {
    return this.http.patch<AdminUser>(`${this.apiUrl}/${id}/role`, { role });
  }

  getAllNotes(search: string, page: number, limit: number) {
    const params = new HttpParams()
      .set('search', search)
      .set('page', page)
      .set('limit', limit);
    return this.http.get<AdminNotesPage>(`${environment.apiUrl}/api/admin/notes`, { params });
  }

  updateNote(id: string, changes: Pick<AdminNote, 'name' | 'content' | 'category' | 'priority' | 'ownerId'>) {
    const { ownerId, ...noteFields } = changes;
    return this.http.patch(`${environment.apiUrl}/api/admin/notes/${id}`, {
      ...noteFields,
      userId: ownerId,
    });
  }
}
