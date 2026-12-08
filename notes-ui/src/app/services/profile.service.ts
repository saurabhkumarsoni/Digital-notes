import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userId: string;
  profileImage: string | null;
  role: 'user' | 'admin';
}

export type ProfileChanges = Pick<UserProfile, 'firstName' | 'lastName' | 'userId'>;

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private get apiRoot() { return environment.apiUrl; }
  private get profileUrl() { return `${this.apiRoot}/api/users/profile`; }
  private readonly profileState = new BehaviorSubject<UserProfile | null>(null);
  readonly profile$ = this.profileState.asObservable();

  constructor(private http: HttpClient) {}

  getProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(this.profileUrl).pipe(tap((profile) => this.profileState.next(profile)));
  }

  updateProfile(changes: ProfileChanges): Observable<UserProfile> {
    return this.http.patch<UserProfile>(this.profileUrl, changes).pipe(tap((profile) => this.profileState.next(profile)));
  }

  uploadProfileImage(file: File): Observable<UserProfile> {
    const formData = new FormData();
    formData.append('profileImage', file);
    return this.http.put<UserProfile>(`${this.profileUrl}/image`, formData)
      .pipe(tap((profile) => this.profileState.next(profile)));
  }

  imageUrl(path: string | null): string | null {
    if (!path) return null;
    return path.startsWith('http') ? path : `${this.apiRoot}${path}`;
  }
}
