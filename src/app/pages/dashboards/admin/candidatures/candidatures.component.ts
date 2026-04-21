import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CandidatureService } from '../../../../core/Services/candidature.service';
import { Candidature } from '../../../../Models/candidature.model';

@Component({
  selector: 'app-candidatures',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './candidatures.component.html',
  styleUrls: ['./candidatures.component.css'] // ou .scss si vous préférez
})
export class CandidaturesComponent implements OnInit {
  loading = false;
  errorMessage: string | null = null;
  candidatures: Candidature[] = [];

  constructor(private candidatureService: CandidatureService) {}

  ngOnInit(): void {
    this.loadCandidatures();
  }

  loadCandidatures(): void {
    this.loading = true;
    this.errorMessage = null;

    this.candidatureService.getCandidatures().subscribe({
      next: (data: Candidature[]) => {
        this.candidatures = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Erreur chargement candidatures :', err);
        this.errorMessage = 'Impossible de charger les candidatures. Veuillez réessayer.';
        this.loading = false;
      }
    });
  }

  getStatutLabel(status: string): string {
    const map: Record<string, string> = {
      EN_ATTENTE: 'En attente',
      SCREENING: 'Screening',
      ENTRETIEN: 'Entretien',
      ACCEPTE: 'Accepté',
      REFUSE: 'Refusé'
    };
    return map[status] || status;
  }

  getStatutClass(status: string): string {
    const map: Record<string, string> = {
      EN_ATTENTE: 'badge badge-warning',
      SCREENING: 'badge badge-info',
      ENTRETIEN: 'badge badge-primary',
      ACCEPTE: 'badge badge-success',
      REFUSE: 'badge badge-danger'
    };
    return map[status] || 'badge badge-secondary';
  }

  getScoreClass(score: number | null): string {
    if (score === null) return 'score-neutral';
    if (score >= 80) return 'score-high';
    if (score >= 50) return 'score-medium';
    return 'score-low';
  }

  // Correction des types pour accepter string | null | undefined
  getDecisionIcon(decision: string | null | undefined): string {
    if (decision === 'ACCEPTE') return '✓';
    if (decision === 'REFUSE') return '✗';
    return '–';
  }

  getDecisionClass(decision: string | null | undefined): string {
    if (decision === 'ACCEPTE') return 'decision-accepted';
    if (decision === 'REFUSE') return 'decision-rejected';
    return 'decision-none';
  }
}
