// src/app/core/Services/dashboard.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { DashboardStats } from '../../Models/dashboard-stats.model';
import { Rapport } from '../../Models/rapport.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {

  private apiUrl = 'http://localhost:8088/api/dashboard';

  constructor(private http: HttpClient) {}

  // =========================
  // STATS
  // =========================
  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/stats`).pipe(
      tap(data => console.log('✅ Stats reçues :', data)),
      catchError(err => {
        console.error('❌ Stats error:', err);
        return of({
          totalCandidatures: 0,
          candidaturesNouvelles: 0,
          candidaturesAcceptees: 0,
          entretiensPlanifies: 0,
          offresOuvertes: 0,
          offresFermees: 0,
          notificationsEnvoyees: 0
        });
      })
    );
  }

  // =========================
  // RAPPORTS (🔥 CORRIGÉ ICI)
  // =========================
  getRapports(): Observable<Rapport[]> {
    return this.http.get<any>(`${this.apiUrl}/rapports`).pipe(

      // 🔥 IMPORTANT : on gère plusieurs formats backend
      map(res => res?.data ?? res?.content ?? res),

      tap(data => console.log('📄 Rapports reçus :', data)),

      catchError(err => {
        console.error('❌ Erreur rapports:', err);
        return of([]);
      })
    );
  }

  // =========================
  // CREATE
  // =========================
  createRapport(rapport: Rapport): Observable<Rapport> {
    return this.http.post<Rapport>(`${this.apiUrl}/rapports`, rapport).pipe(
      tap(() => console.log('✅ Rapport créé'))
    );
  }

  // =========================
  // DELETE
  // =========================
  deleteRapport(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/rapports/${id}`).pipe(
      tap(() => console.log(`🗑 Rapport supprimé : ${id}`))
    );
  }
}
