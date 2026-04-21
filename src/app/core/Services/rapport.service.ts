import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rapport } from '../../Models/rapport.model';

@Injectable({ providedIn: 'root' })
export class RapportService {
  private apiUrl = 'http://localhost:8088/api/dashboard/rapports'; // adapter le port

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  getRapports(): Observable<Rapport[]> {
    return this.http.get<Rapport[]>(this.apiUrl, { headers: this.getAuthHeaders() });
  }
  updateRapport(id: number, rapport: Partial<Rapport>): Observable<Rapport> {
  return this.http.put<Rapport>(`${this.apiUrl}/${id}`, rapport);
}

  createRapport(rapport: Rapport): Observable<Rapport> {
    return this.http.post<Rapport>(this.apiUrl, rapport, { headers: this.getAuthHeaders() });
  }

  deleteRapport(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
  }
}
