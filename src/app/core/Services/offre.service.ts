// src/app/core/Services/offre.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Offre } from '../../Models/offre.model';

@Injectable({ providedIn: 'root' })
export class OffreService {
  private apiUrl = 'http://localhost:8089/api/offres';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  // ====================== CHARGER TOUTES LES OFFRES ======================
  getAllOffres(): Observable<Offre[]> {
    return this.http.get<Offre[]>(this.apiUrl, { headers: this.getAuthHeaders() })
      .pipe(catchError(error => throwError(() => error)));
  }

  // ====================== RECHERCHE AVANCÉE (recommandée) ======================
  searchOffres(
    motCle: string = '',
    categorie: string = '',
    statut: string = '',
    ouvertesSeulement: boolean = false
  ): Observable<Offre[]> {

    let params = new HttpParams();

    // Ajouter uniquement les paramètres qui ont une valeur significative
    if (motCle && motCle.trim() !== '') {
      params = params.set('motCle', motCle.trim());
    }
    if (categorie && categorie.trim() !== '') {
      params = params.set('categorie', categorie.trim());
    }
    if (statut && statut.trim() !== '') {
      params = params.set('statut', statut.trim());
    }
    // Pour le boolean : on l'envoie seulement si true (pour simplifier)
    if (ouvertesSeulement === true) {
      params = params.set('ouvertesSeulement', 'true');
    }

    return this.http.get<Offre[]>(`${this.apiUrl}/search`, {
      headers: this.getAuthHeaders(),
      params: params
    }).pipe(
      catchError(error => {
        console.error('❌ Erreur lors de l’appel /search :', error);
        return throwError(() => error);
      })
    );
  }

  // ====================== AUTRES MÉTHODES (gardées telles quelles) ======================
  getOffreById(id: number): Observable<Offre> {
    return this.http.get<Offre>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() })
      .pipe(catchError(error => throwError(() => error)));
  }

  createOffre(offre: Offre): Observable<Offre> {
    return this.http.post<Offre>(this.apiUrl, offre, { headers: this.getAuthHeaders() })
      .pipe(catchError(error => throwError(() => error)));
  }

  updateOffre(id: number, offre: Offre): Observable<Offre> {
    return this.http.put<Offre>(`${this.apiUrl}/${id}`, offre, { headers: this.getAuthHeaders() })
      .pipe(catchError(error => throwError(() => error)));
  }

  deleteOffre(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() })
      .pipe(catchError(error => throwError(() => error)));
  }

  getOffresOuvertes(): Observable<Offre[]> {
    return this.http.get<Offre[]>(`${this.apiUrl}/ouvertes`, {
      headers: this.getAuthHeaders()
    });
  }
}
