// rh-candidatures.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CandidatureService } from '../../../../core/Services/candidature.service';

@Component({
  selector: 'app-rh-candidatures',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './candidature.component.html', // ⚠️ nom exact du fichier HTML
  styleUrls: ['./candidature.component.css']
})
export class RhCandidaturesComponent implements OnInit {
  candidatures: any[] = [];
  loading = false;
  errorMessage = '';

  constructor(private candidatureService: CandidatureService) {}

  ngOnInit(): void {
    this.loadCandidatures();
  }

  loadCandidatures(): void {
    this.loading = true;
    this.errorMessage = '';
    this.candidatureService.getCandidatures().subscribe({
      next: (data) => {
        this.candidatures = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement candidatures', err);
        this.errorMessage = 'Impossible de charger les candidatures.';
        this.loading = false;
      }
    });
  }

  getStatutClass(statut: string): string {
    const classes: Record<string, string> = {
      'NOUVEAU': 'badge-info',
      'SCREENING': 'badge-warning',
      'ENTRETIEN': 'badge-primary',
      'ACCEPTEE': 'badge-success',
      'REFUSEE': 'badge-danger'
    };
    return classes[statut?.toUpperCase()] || 'badge-secondary';
  }

  getStatutLabel(statut: string): string {
    const labels: Record<string, string> = {
      'NOUVEAU': 'Nouveau',
      'SCREENING': 'Screening',
      'ENTRETIEN': 'Entretien',
      'ACCEPTEE': 'Acceptée',
      'REFUSEE': 'Refusée'
    };
    return labels[statut?.toUpperCase()] || statut || '-';
  }

  getScoreClass(score: number): string {
    if (score >= 80) return 'score-high';
    if (score >= 50) return 'score-medium';
    return 'score-low';
  }

  getDecisionClass(decision: string): string {
    if (decision === 'ACCEPTEE') return 'decision-accept';
    if (decision === 'REFUSEE') return 'decision-refuse';
    return '';
  }

  getDecisionIcon(decision: string): string {
    if (decision === 'ACCEPTEE') return '✅';
    if (decision === 'REFUSEE') return '❌';
    return '';
  }
}
