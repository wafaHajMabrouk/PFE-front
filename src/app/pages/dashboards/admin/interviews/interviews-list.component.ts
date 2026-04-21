import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { InterviewService } from '../../../../core/Services/interview.service';
import { Interview } from '../../../../Models/interview.model';

@Component({
  selector: 'app-interviews-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './interviews-list.component.html',
 
})
export class InterviewsListComponent implements OnInit, OnDestroy {
  interviews: Interview[] = [];
  loading = false;
  error: string | null = null;
  private subscriptions = new Subscription();

  constructor(private interviewService: InterviewService) {}

  ngOnInit(): void {
    this.loadInterviews();
  }

  loadInterviews(): void {
    this.loading = true;
    this.error = null;
    this.subscriptions.add(
      this.interviewService.getInterviews().subscribe({
        next: (data) => {
          this.interviews = data;
          this.loading = false;
        },
        error: (err) => {
          console.error('Erreur chargement entretiens:', err);
          this.error = 'Impossible de charger la liste des entretiens.';
          this.loading = false;
        }
      })
    );
  }

  // Méthode pour afficher le nom du candidat (ou un fallback)
  getCandidateName(interview: Interview): string {
    if (interview.candidateName) return interview.candidateName;
    if (interview.candidatureId) return `Candidat ${interview.candidatureId}`;
    return 'Nom inconnu';
  }

  getStatusLabel(statut?: string): string {
    const map: Record<string, string> = {
      'PLANIFIE': 'Planifié',
      'TERMINE': 'Terminé',
      'ANNULE': 'Annulé'
    };
    return map[statut || ''] || statut || 'Planifié';
  }

  getStatusClass(statut?: string): string {
    const map: Record<string, string> = {
      'PLANIFIE': 'bg-yellow-100 text-yellow-700',
      'TERMINE': 'bg-green-100 text-green-700',
      'ANNULE': 'bg-red-100 text-red-700'
    };
    return map[statut || ''] || 'bg-gray-100 text-gray-700';
  }

  getTypeClass(type?: string): string {
    if (type === 'Visio') return 'bg-blue-100 text-blue-700';
    if (type === 'Présentiel') return 'bg-purple-100 text-purple-700';
    return 'bg-gray-100 text-gray-700';
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
