import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CandidatureService } from '../../../../core/Services/candidature.service';
import { Candidature } from '../../../../Models/candidature.model';

@Component({
  selector: 'app-candidatures-recruteur',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './candidatures.component.html',
  styleUrls: ['./candidatures.component.css']
})
export class CandidaturesRecruteurComponent implements OnInit {

  candidatures: Candidature[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';
  analyzingId: number | null = null;

  editingCandidature: Candidature | null = null;

  constructor(private candidatureService: CandidatureService) {}

  ngOnInit(): void {
    this.loadCandidatures();
  }

  // ================= LOAD =================
  loadCandidatures(): void {
    this.loading = true;

    this.candidatureService.getCandidatures().subscribe({
      next: (data) => {
        this.candidatures = data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Erreur chargement candidatures';
        this.loading = false;
      }
    });
  }

  // ================= VIEW CV (PDF) =================


  // ================= ANALYSE IA =================
  analyserCandidature(id: number): void {
    if (this.analyzingId) return;

    this.analyzingId = id;

    this.candidatureService.analyserCandidature(id).subscribe({
      next: (updated) => {
        const index = this.candidatures.findIndex(c => c.id === updated.id);
        if (index !== -1) this.candidatures[index] = updated;

        this.successMessage = 'Analyse terminée';
        setTimeout(() => this.successMessage = '', 3000);

        this.analyzingId = null;
      },
      error: () => {
        this.errorMessage = 'Erreur analyse IA';
        setTimeout(() => this.errorMessage = '', 3000);
        this.analyzingId = null;
      }
    });
  }

  // ================= UPDATE =================
  updateCandidature(c: Candidature): void {
    this.editingCandidature = { ...c };
  }

  submitEdit(): void {
    if (!this.editingCandidature) return;

    this.candidatureService
      .updateCandidature(this.editingCandidature.id!, this.editingCandidature)
      .subscribe({
        next: (updated) => {
          const index = this.candidatures.findIndex(c => c.id === updated.id);
          if (index !== -1) this.candidatures[index] = updated;

          this.successMessage = 'Mise à jour réussie';
          setTimeout(() => this.successMessage = '', 3000);

          this.editingCandidature = null;
        },
        error: () => {
          this.errorMessage = 'Erreur mise à jour';
        }
      });
  }

  cancelEdit(): void {
    this.editingCandidature = null;
  }

  // ================= DELETE =================
  deleteCandidature(id: number, index: number): void {
    if (!confirm('Supprimer cette candidature ?')) return;

    this.candidatureService.deleteCandidature(id).subscribe({
      next: () => {
        this.candidatures.splice(index, 1);
        this.successMessage = 'Supprimé';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.errorMessage = 'Erreur suppression';
      }
    });
  }

  // ================= STATUS =================
  getStatusLabel(status: string): string {
    const map: any = {
      'EN_ATTENTE': 'En attente',
      'ACCEPTE': 'Accepté',
      'REFUSE': 'Refusé'
    };
    return map[status] || status;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'ACCEPTE': return 'status-accepted';
      case 'REFUSE': return 'status-rejected';
      default: return 'status-pending';
    }
  }
 viewCV(candidatureId: number): void {
  this.candidatureService.downloadCV(candidatureId).subscribe({
    next: (blob: Blob) => {

      console.log("SIZE:", blob.size);

      if (!blob || blob.size === 0) {
        alert("❌ Aucun CV trouvé");
        return;
      }

      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    },

    error: (err) => {
      if (err.status === 404) {
        alert("❌ CV non trouvé pour cette candidature");
      } else {
        alert("❌ Erreur serveur");
      }
    }
  });
}
}
