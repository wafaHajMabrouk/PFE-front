import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OffreService } from '../../../../core/Services/offre.service';
import { CandidatureService } from '../../../../core/Services/candidature.service';
import { Offre } from '../../../../Models/offre.model';

@Component({
  selector: 'app-offres',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './offres.component.html',
  styleUrls: ['./offres.component.css']
})
export class OffresComponent implements OnInit {

  offres: Offre[] = [];
  loading = false;
  errorMessage = '';

  // Filtres
  searchTerm: string = '';
  selectedCategorie: string = '';
  selectedStatut: string = '';
  ouvertesSeulement: boolean = false;

  // Modal
  selectedOffre: Offre | null = null;
  selectedFile: File | null = null;
  isSubmitting = false;
  successMessage = '';
  errorModalMessage = '';

  constructor(
    private offreService: OffreService,
    private candidatureService: CandidatureService
  ) {}

  ngOnInit(): void {
    this.loadOffres();
  }

  // ====================== CHARGEMENT PRINCIPAL ======================
  loadOffres(): void {
    this.loading = true;
    this.errorMessage = '';

    const hasFilter = !!(this.searchTerm.trim() ||
                        this.selectedCategorie ||
                        this.selectedStatut ||
                        this.ouvertesSeulement);

    if (!hasFilter) {
      // Aucun filtre → charger toutes les offres (plus fiable)
      this.loadAllOffres();
    } else {
      // Avec filtres → utiliser la recherche avancée
      this.loadWithFilters();
    }
  }

  private loadAllOffres(): void {
    this.offreService.getAllOffres().subscribe({
      next: (data: Offre[]) => {
        this.offres = data || [];
        this.loading = false;
        console.log(`✅ ${this.offres.length} offres chargées (toutes)`);
      },
      error: (err: any) => {
        console.error('Erreur getAllOffres:', err);
        this.errorMessage = 'Impossible de charger les offres. Vérifiez que le backend est démarré (port 8089).';
        this.loading = false;
      }
    });
  }

  private loadWithFilters(): void {
    this.offreService.searchOffres(
      this.searchTerm.trim(),
      this.selectedCategorie,
      this.selectedStatut,
      this.ouvertesSeulement
    ).subscribe({
      next: (data: Offre[]) => {
        this.offres = data || [];
        this.loading = false;
        console.log(`✅ ${this.offres.length} offres trouvées avec les filtres`);
      },
      error: (err: any) => {
        console.error('Erreur searchOffres:', err);
        this.errorMessage = 'Erreur avec les filtres. Affichage de toutes les offres...';
        this.loadAllOffres();   // Fallback automatique
      }
    });
  }

  // ====================== FILTRES ======================
  applyFilters(): void {
    this.loadOffres();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedCategorie = '';
    this.selectedStatut = '';
    this.ouvertesSeulement = false;
    this.loadOffres();
  }

  // ====================== MODAL (inchangé) ======================
  openPostulerModal(offre: Offre): void {
    if (offre.statut === 'FERME') {
      this.errorModalMessage = 'Cette offre est fermée, vous ne pouvez pas postuler.';
      setTimeout(() => this.errorModalMessage = '', 3000);
      return;
    }

    this.selectedOffre = offre;
    this.selectedFile = null;
    this.successMessage = '';
    this.errorModalMessage = '';
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      this.selectedFile = file;
      this.errorModalMessage = '';
    } else {
      this.errorModalMessage = 'Veuillez sélectionner un fichier PDF uniquement.';
      this.selectedFile = null;
    }
  }

  submitCandidature(): void {
    if (!this.selectedOffre || !this.selectedFile) {
      this.errorModalMessage = 'Veuillez sélectionner un CV (PDF).';
      return;
    }

    if (this.selectedOffre.statut === 'FERME') {
      this.errorModalMessage = 'Cette offre est fermée. Impossible de postuler.';
      return;
    }

    const candidateId = Number(localStorage.getItem('userId'));
    if (!candidateId) {
      this.errorModalMessage = 'Utilisateur non identifié. Veuillez vous reconnecter.';
      return;
    }

    this.isSubmitting = true;
    this.errorModalMessage = '';
    this.successMessage = '';

    const newCandidature = {
      candidateId: candidateId,
      offre: { id: this.selectedOffre.id }
    };

    this.candidatureService.addCandidature(newCandidature).subscribe({
      next: (candidature: any) => {
        this.candidatureService.uploadCV(candidature.id, this.selectedFile!).subscribe({
          next: () => {
            this.successMessage = '✅ Candidature envoyée avec succès !';
            this.isSubmitting = false;
            setTimeout(() => this.closeModal(), 2500);
          },
          error: (err: any) => {
            console.error('Erreur upload CV:', err);
            this.errorModalMessage = 'Erreur lors de l\'upload du CV.';
            this.isSubmitting = false;
          }
        });
      },
      error: (err: any) => {
        console.error('Erreur création candidature:', err);
        this.errorModalMessage = err.error?.message ||
          'Erreur lors de la création de la candidature.';
        this.isSubmitting = false;
      }
    });
  }

  closeModal(): void {
    this.selectedOffre = null;
    this.selectedFile = null;
    this.successMessage = '';
    this.errorModalMessage = '';
    this.isSubmitting = false;
  }
}
