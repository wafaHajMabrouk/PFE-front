import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { Candidature } from '../../Models/candidature.model';

@Injectable({ providedIn: 'root' })
export class CandidatureService {
  private apiUrl = 'http://localhost:8089/api/candidatures';
  private authApiUrl = 'http://localhost:8087/api/users';
  private usersMap = new Map<number, string>();

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  private loadAllUsers(): Observable<Map<number, string>> {
    if (this.usersMap.size > 0) {
      return of(this.usersMap);
    }
    return this.http.get<any[]>(this.authApiUrl, { headers: this.getAuthHeaders() }).pipe(
      map(users => {
        users.forEach(user => {
          const name = `${user.nom} ${user.prenom}`.trim() || `Candidat ${user.id}`;
          this.usersMap.set(user.id, name);
        });
        return this.usersMap;
      }),
      catchError(() => of(this.usersMap))
    );
  }

  // Méthode centrale de normalisation
  private mapCandidature(item: any): Candidature {
    return {
      id: item.id,
      candidateId: item.candidateId,
      candidateName: item.candidateName ?? `Candidat ${item.candidateId}`,
      offreId: item.offreId ?? item.offre?.id ?? null,
      offreTitle: item.offreTitle ?? item.offre?.titre ?? `Offre ${item.offreId ?? 'inconnue'}`,
      status: item.status ?? 'EN_ATTENTE',
      score: item.score !== undefined && item.score !== null ? item.score : null,
      decision: item.decision ?? null
    };
  }

  getCandidatures(): Observable<Candidature[]> {
    return this.http.get<any[]>(this.apiUrl, { headers: this.getAuthHeaders() }).pipe(
      switchMap(candidatures => {
        if (!candidatures.length) return of([]);
        return this.loadAllUsers().pipe(
          map(usersMap => {
            return candidatures.map(c => ({
              ...c,
              candidateName: usersMap.get(c.candidateId) ?? `Candidat ${c.candidateId}`
            }));
          })
        );
      }),
      map(data => data.map(item => this.mapCandidature(item))),
      catchError(error => throwError(() => error))
    );
  }

  getCandidaturesByCandidate(candidateId: number): Observable<Candidature[]> {
    return this.http.get<any[]>(`${this.apiUrl}/candidate/${candidateId}`, { headers: this.getAuthHeaders() }).pipe(
      map(data => data.map(item => this.mapCandidature(item))),
      catchError(error => {
        console.error(`❌ Erreur chargement candidatures pour candidate ${candidateId}`, error);
        return throwError(() => error);
      })
    );
  }

  addCandidature(candidature: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, candidature, { headers: this.getAuthHeaders() })
      .pipe(catchError(error => throwError(() => error)));
  }

  createCandidature(candidature: any): Observable<any> {
    return this.addCandidature(candidature);
  }

  uploadCV(candidatureId: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/${candidatureId}/cv`, formData, { headers: this.getAuthHeaders() })
      .pipe(catchError(error => throwError(() => error)));
  }

  analyserCandidature(id: number): Observable<Candidature> {
    return this.http.post<Candidature>(`${this.apiUrl}/${id}/analyser`, {}, { headers: this.getAuthHeaders() })
      .pipe(
        map(data => this.mapCandidature(data)),
        catchError(error => throwError(() => error))
      );
  }

  getAcceptedCandidatures(): Observable<Candidature[]> {
    return this.http.get<Candidature[]>(`${this.apiUrl}/acceptees`).pipe(
      map(data => data.map(item => this.mapCandidature(item)))
    );
  }

  getAcceptedCandidaturesByRecruteur(recruteurId: number): Observable<Candidature[]> {
    return this.http.get<Candidature[]>(`${this.apiUrl}/recruteur/${recruteurId}/acceptees`, { headers: this.getAuthHeaders() })
      .pipe(
        map(data => data.map(item => this.mapCandidature(item))),
        catchError(error => throwError(() => error))
      );
  }

  updateCandidature(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data, { headers: this.getAuthHeaders() });
  }

  deleteCandidature(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
  }

downloadCV(id: number) {
  return this.http.get(
    `http://localhost:8089/api/cv/download/by-candidature/${id}`,
    {
      responseType: 'blob',
      headers: this.getAuthHeaders() // ✅ sécurité
    }
  );
}
getCandidatureById(id: number): Observable<Candidature> {
  return this.http.get<Candidature>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() })
    .pipe(catchError(error => throwError(() => error)));
}
}
