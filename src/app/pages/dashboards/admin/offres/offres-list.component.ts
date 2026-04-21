import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { OffreService } from '../../../../core/Services/offre.service';
import { Offre } from '../../../../Models/offre.model';

@Component({
  selector: 'app-offres-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './offres-list.component.html'
})
export class OffresListComponent implements OnInit, OnDestroy {
  offres: Offre[] = [];
  filteredOffres: Offre[] = [];
  loading = false;
  error: string | null = null;

  searchMotCle = '';
  searchCategorie = '';
  searchStatut = '';
  ouvertesSeulement = false;

  categories: string[] = [];
  statuts: string[] = ['OUVERTE', 'FERMEE', 'EN_ATTENTE'];

  private subscriptions = new Subscription();

  constructor(private offreService: OffreService) {}

  ngOnInit(): void {
    this.loadOffres();
  }

  loadOffres(): void {
    this.loading = true;
    this.error = null;
    this.subscriptions.add(
      this.offreService.searchOffres(
        this.searchMotCle,
        this.searchCategorie,
        this.searchStatut,
        this.ouvertesSeulement
      ).subscribe({
        next: (data) => {
          this.offres = data;
          this.filteredOffres = data;
          this.extractCategories(data);
          this.loading = false;
        },
        error: (err) => {
          console.error('Erreur chargement offres:', err);
          this.error = 'Impossible de charger la liste des offres.';
          this.loading = false;
        }
      })
    );
  }

  private extractCategories(offres: Offre[]): void {
    const cats = new Set<string>();
    offres.forEach(offre => {
      if (offre.categorie) cats.add(offre.categorie);
    });
    this.categories = Array.from(cats);
  }

  onFilterChange(): void {
    this.loadOffres();
  }

  resetFilters(): void {
    this.searchMotCle = '';
    this.searchCategorie = '';
    this.searchStatut = '';
    this.ouvertesSeulement = false;
    this.loadOffres();
  }

  deleteOffre(id: number): void {
    if (!confirm('Supprimer définitivement cette offre ?')) return;
    this.subscriptions.add(
      this.offreService.deleteOffre(id).subscribe({
        next: () => {
          this.offres = this.offres.filter(o => o.id !== id);
          this.filteredOffres = this.filteredOffres.filter(o => o.id !== id);
        },
        error: (err) => {
          console.error('Erreur suppression:', err);
          alert('Erreur lors de la suppression');
        }
      })
    );
  }

  // Ces méthodes acceptent maintenant `string | undefined`
  getStatusClass(statut: string | undefined): string {
    if (!statut) return 'bg-gray-100 text-gray-600';
    switch (statut) {
      case 'OUVERTE': return 'bg-green-100 text-green-700';
      case 'FERMEE': return 'bg-red-100 text-red-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  }

  getStatusLabel(statut: string | undefined): string {
    if (!statut) return 'Inconnu';
    switch (statut) {
      case 'OUVERTE': return 'Ouverte';
      case 'FERMEE': return 'Fermée';
      default: return 'En attente';
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
