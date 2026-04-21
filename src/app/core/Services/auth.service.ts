// src/app/core/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private API = 'http://localhost:8087/api/auth';

  constructor(private http: HttpClient) {}

  register(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    console.log('📤 Payload envoyé :', JSON.stringify(data, null, 2));
    return this.http.post(`${this.API}/register`, data, { headers }).pipe(
      tap(response => console.log('✅ Réponse backend :', response))
    );
  }

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.API}/login`, credentials).pipe(
      tap((data: any) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role?.toUpperCase() || '');
        localStorage.setItem('email', data.email || credentials.email);
        localStorage.setItem('userId', data.id?.toString() || '');
        localStorage.setItem('nom', data.nom || '');
        localStorage.setItem('prenom', data.prenom || '');
        console.log('🔐 Login réussi – rôle :', data.role, 'id :', data.id);
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getRole(): string | null {
    return localStorage.getItem('role');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.clear();
  }
}
