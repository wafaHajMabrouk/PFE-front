import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OffreService } from '../../../../core/Services/offre.service';
import { Offre } from '../../../../Models/offre.model';

@Component({
  selector: 'app-offre',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './offre.component.html',
  styleUrls: ['./offre.component.css']
})
export class OffreComponent implements OnInit {
  offres: Offre[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';

  // Formulaire
  showForm = false;
  isEditing = false;
  formTitle = 'Nouvelle offre';

  currentOffre: Offre = {
    titre: '',
    description: '',
    categorie: '',
    motCle: '',
    dateLimite: '',
    maxCandidatures: undefined,
    statut: ''
  };

  // Liste des catégories
  categories: string[] = [
    'Informatique',
    'Finance',
    'Marketing',
    'Ressources Humaines',
    'Design',
    'Commercial',
    'Management',
    'Stage'
  ];

  constructor(private offreService: OffreService) {}

  ngOnInit(): void {
    this.loadOffres();
  }

  loadOffres(): void {
    this.loading = true;
    this.offreService.getAllOffres().subscribe({
      next: (data) => {
        this.offres = data;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur lors du chargement des offres.';
        this.loading = false;
      }
    });
  }

  openCreateForm(): void {
    this.isEditing = false;
    this.currentOffre = {
      titre: '',
      description: '',
      categorie: '',
      motCle: '',
      dateLimite: '',
      maxCandidatures: undefined,
      statut: ''
    };
    this.formTitle = 'Nouvelle offre';
    this.showForm = true;
  }

  openEditForm(offre: Offre): void {
    this.isEditing = true;
    this.currentOffre = { ...offre };
    this.formTitle = 'Modifier l\'offre';
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.errorMessage = '';
    this.loading = false;
  }

  saveOffre(): void {
    // Validation des champs obligatoires
    if (
      !this.currentOffre.titre?.trim() ||
      !this.currentOffre.description?.trim() ||
      !this.currentOffre.categorie?.trim() ||
      !this.currentOffre.motCle?.trim()
    ) {
      this.errorMessage = 'Tous les champs obligatoires (titre, description, catégorie, mot clé) doivent être remplis.';
      setTimeout(() => (this.errorMessage = ''), 3000);
      return;
    }

    // Nettoyer les champs optionnels (envoyer null si vide)
    const payload: any = { ...this.currentOffre };
    if (!payload.dateLimite) delete payload.dateLimite;
    if (!payload.maxCandidatures) delete payload.maxCandidatures;
    delete payload.statut; // le statut est géré par le backend

    this.loading = true;
    this.errorMessage = '';

    if (this.isEditing && this.currentOffre.id) {
      this.offreService.updateOffre(this.currentOffre.id, payload).subscribe({
        next: () => {
          this.successMessage = 'Offre mise à jour avec succès';
          this.afterSave();
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Erreur lors de la mise à jour.';
          this.loading = false;
        }
      });
    } else {
      this.offreService.createOffre(payload).subscribe({
        next: () => {
          this.successMessage = 'Offre créée avec succès';
          this.afterSave();
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Erreur lors de la création.';
          this.loading = false;
        }
      });
    }
  }

  private afterSave(): void {
    this.closeForm();
    this.loadOffres();
    setTimeout(() => (this.successMessage = ''), 3000);
  }

  deleteOffre(id: number): void {
    if (confirm('Voulez-vous vraiment supprimer cette offre ?')) {
      this.loading = true;
      this.offreService.deleteOffre(id).subscribe({
        next: () => {
          this.successMessage = 'Offre supprimée avec succès';
          this.loadOffres();
          setTimeout(() => (this.successMessage = ''), 3000);
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Erreur lors de la suppression.';
          this.loading = false;
        }
      });
    }
  }
}
