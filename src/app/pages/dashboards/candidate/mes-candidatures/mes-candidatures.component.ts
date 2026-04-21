import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription, interval, of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';

import { CandidatureService } from '../../../../core/Services/candidature.service';
import { RefreshService } from '../../../../core/Services/refresh.service';
import { Candidature } from '../../../../Models/candidature.model';

@Component({
  selector: 'app-mes-candidatures',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mes-candidatures.component.html',
  styleUrls: ['./mes-candidatures.component.css']
})
export class MesCandidaturesComponent implements OnInit, OnDestroy {

  candidatures: Candidature[] = [];
  isLoading = true;
  errorMessage: string | null = null;

  private currentUserId: number | null = null;
  private subscriptions = new Subscription();

  constructor(
    private candidatureService: CandidatureService,
    private refreshService: RefreshService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserAndCandidatures();

    // Auto‑refresh toutes les 30 secondes (si userId connu)
    this.subscriptions.add(
      interval(30000).pipe(
        switchMap(() => {
          if (!this.currentUserId) return of([]);
          return this.candidatureService.getCandidaturesByCandidate(this.currentUserId).pipe(
            catchError(err => {
              console.error('Auto-refresh error', err);
              return of([]);
            })
          );
        })
      ).subscribe(data => {
        if (data.length || this.candidatures.length) {
          this.candidatures = data;
          this.logStatuses(); // pour déboguer
        }
      })
    );

    // Rafraîchissement déclenché par d'autres composants
    this.subscriptions.add(
      this.refreshService.refreshCandidatures$.subscribe(() => {
        if (this.currentUserId) this.loadCandidatures();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadUserAndCandidatures(): void {
    const userId = localStorage.getItem('userId');
    if (!userId || isNaN(Number(userId))) {
      this.errorMessage = 'Utilisateur non identifié. Veuillez vous reconnecter.';
      this.isLoading = false;
      return;
    }
    this.currentUserId = Number(userId);
    this.loadCandidatures();
  }

  loadCandidatures(): void {
    if (!this.currentUserId) return;

    this.isLoading = true;
    this.errorMessage = null;

    this.candidatureService.getCandidaturesByCandidate(this.currentUserId)
      .subscribe({
        next: (data) => {
          console.log('📦 Candidatures brutes :', JSON.parse(JSON.stringify(data)));
          this.candidatures = data;
          this.logStatuses();
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erreur chargement candidatures', err);
          this.errorMessage = 'Impossible de charger vos candidatures.';
          this.isLoading = false;
        }
      });
  }

  // Affiche les statuts dans la console pour déboguer
  private logStatuses(): void {
    console.log('Statuts des candidatures :');
    this.candidatures.forEach(c => {
      console.log(`- ${c.offreTitle} : status = "${c.status}"`);
    });
  }

  refresh(): void {
    this.loadCandidatures();
  }

  retryLoad(): void {
    this.loadCandidatures();
  }

  goToOffres(): void {
    this.router.navigate(['/candidate/offres']);
  }

  // ============= MAPPING FLEXIBLE (supporte plusieurs formats) =============
  getStatusLabel(status: string): string {
    if (!status) return 'Inconnu';
    const upper = status.toUpperCase();
    if (upper === 'EN_ATTENTE') return 'En attente';
    if (upper === 'SCREENING') return 'Screening';
    if (upper === 'ENTRETIEN') return 'Entretien';
    if (upper === 'ACCEPTE' || upper === 'ACCEPTEE') return 'Accepté';
    if (upper === 'REFUSE' || upper === 'REFUSEE') return 'Refusé';
    return status;
  }

  getStatusClass(status: string): string {
    if (!status) return 'badge-secondary';
    const upper = status.toUpperCase();
    if (upper === 'EN_ATTENTE') return 'badge-warning';
    if (upper === 'SCREENING') return 'badge-info';
    if (upper === 'ENTRETIEN') return 'badge-primary';
    if (upper === 'ACCEPTE' || upper === 'ACCEPTEE') return 'badge-success';
    if (upper === 'REFUSE' || upper === 'REFUSEE') return 'badge-danger';
    return 'badge-secondary';
  }

  getScoreClass(score: number): string {
    if (score >= 80) return 'score-high';
    if (score >= 50) return 'score-medium';
    return 'score-low';
  }

  getDecisionClass(decision: string): string {
    if (!decision) return '';
    const upper = decision.toUpperCase();
    if (upper === 'ACCEPTE' || upper === 'ACCEPTEE') return 'decision-accepted';
    if (upper === 'REFUSE' || upper === 'REFUSEE') return 'decision-rejected';
    return '';
  }
}
