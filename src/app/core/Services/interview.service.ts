// src/app/core/Services/interview.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Interview } from '../../Models/interview.model';

@Injectable({ providedIn: 'root' })
export class InterviewService {

  private interviewApiUrl = 'http://localhost:8091/api/interviews';
  private candidateApiUrl = 'http://localhost:8089/api/candidatures';
  private recruteurApiUrl = 'http://localhost:8087/api/recruteurs';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  getInterviews(): Observable<Interview[]> {
    return this.http.get<Interview[]>(this.interviewApiUrl, { headers: this.getAuthHeaders() });
  }

  getInterviewsByRecruteur(recruteurId: number): Observable<Interview[]> {
    return this.http.get<Interview[]>(`${this.interviewApiUrl}/recruteur/${recruteurId}`, { headers: this.getAuthHeaders() });
  }

  createInterview(interview: Interview): Observable<Interview> {
    console.log('📤 Payload envoyé :', JSON.stringify(interview, null, 2));
    return this.http.post<Interview>(this.interviewApiUrl, interview, { headers: this.getAuthHeaders() });
  }

  deleteInterview(id: number): Observable<void> {
    return this.http.delete<void>(`${this.interviewApiUrl}/${id}`, { headers: this.getAuthHeaders() });
  }

  evaluateInterview(id: number, score: number, feedback: string): Observable<Interview> {
    return this.http.put<Interview>(`${this.interviewApiUrl}/${id}/evaluation`, { score, feedback }, { headers: this.getAuthHeaders() });
  }

  getAcceptedCandidates(): Observable<any[]> {
    return this.http.get<any[]>(`${this.candidateApiUrl}/isaccepted`, { headers: this.getAuthHeaders() });
  }

  getRecruteurs(): Observable<any[]> {
    return this.http.get<any[]>(this.recruteurApiUrl, { headers: this.getAuthHeaders() });
  }
}
