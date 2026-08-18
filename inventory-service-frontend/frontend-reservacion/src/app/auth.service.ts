import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../environments/environment';
import { AuthResponse } from './models';

const API_URL = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'inventory-auth';
  readonly session = signal<AuthResponse | null>(this.readSession());
  constructor(private readonly http: HttpClient) {}
  login(email: string, password: string): Observable<AuthResponse> { return this.http.post<AuthResponse>(`${API_URL}/auth/login`, { email, password }).pipe(tap(response => this.saveSession(response))); }
  register(name: string, email: string, password: string): Observable<AuthResponse> { return this.http.post<AuthResponse>(`${API_URL}/auth/register`, { name, email, password }).pipe(tap(response => this.saveSession(response))); }
  logout(): void { localStorage.removeItem(this.storageKey); this.session.set(null); }
  private saveSession(response: AuthResponse): void { localStorage.setItem(this.storageKey, JSON.stringify(response)); this.session.set(response); }
  private readSession(): AuthResponse | null { if (typeof localStorage === 'undefined') return null; const raw = localStorage.getItem(this.storageKey); try { return raw ? JSON.parse(raw) as AuthResponse : null; } catch { return null; } }
}
