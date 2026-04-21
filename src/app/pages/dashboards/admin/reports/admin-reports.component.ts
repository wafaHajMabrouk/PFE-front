import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RapportService } from '../../../../core/Services/rapport.service';
import { Rapport } from '../../../../Models/rapport.model';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-reports.component.html',
  styleUrls: ['./admin-reports.component.css']
})
export class AdminReportsComponent implements OnInit {
  rapports: Rapport[] = [];
  filteredRapports: Rapport[] = [];
  paginatedRapports: Rapport[] = [];

  loading = false;
  errorMessage = '';
  successMessage = '';

  // Vue & Pagination
  viewMode: 'table' | 'cards' = 'table';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  // Filtres
  searchTerm = '';
  dateFilterStart: string = '';
  dateFilterEnd: string = '';
  sortBy: 'date_desc' | 'date_asc' | 'title_asc' | 'title_desc' = 'date_desc';

  // Modal
  showModal = false;
  editingRapport: Rapport | null = null;
  formRapport: Partial<Rapport> = { titre: '', description: '' };

  constructor(private rapportService: RapportService) {}

  ngOnInit(): void {
    this.loadRapports();
  }

  loadRapports(): void {
    this.loading = true;
    this.rapportService.getRapports().subscribe({
      next: (data) => {
        this.rapports = data;
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les rapports.';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.rapports];

    // Recherche
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(r =>
        r.titre.toLowerCase().includes(term) ||
        (r.description && r.description.toLowerCase().includes(term))
      );
    }

    // Filtre date
    if (this.dateFilterStart) {
      const start = new Date(this.dateFilterStart);
      filtered = filtered.filter(r => new Date(r.dateCreation!) >= start);
    }
    if (this.dateFilterEnd) {
      const end = new Date(this.dateFilterEnd);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter(r => new Date(r.dateCreation!) <= end);
    }

    // Tri
    switch (this.sortBy) {
      case 'date_desc':
        filtered.sort((a, b) => new Date(b.dateCreation!).getTime() - new Date(a.dateCreation!).getTime());
        break;
      case 'date_asc':
        filtered.sort((a, b) => new Date(a.dateCreation!).getTime() - new Date(b.dateCreation!).getTime());
        break;
      case 'title_asc':
        filtered.sort((a, b) => a.titre.localeCompare(b.titre));
        break;
      case 'title_desc':
        filtered.sort((a, b) => b.titre.localeCompare(a.titre));
        break;
    }

    this.filteredRapports = filtered;
    this.resetPagination();
  }

  onSearch(): void {
    this.applyFilters();
  }

  resetPagination(): void {
    this.currentPage = 1;
    this.updatePaginatedRapports();
  }

  updatePaginatedRapports(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedRapports = this.filteredRapports.slice(start, end);
    this.totalPages = Math.ceil(this.filteredRapports.length / this.pageSize) || 1;
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedRapports();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePaginatedRapports();
    }
  }

  openCreateModal(): void {
    this.editingRapport = null;
    this.formRapport = { titre: '', description: '' };
    this.showModal = true;
  }

  openEditModal(rapport: Rapport): void {
    this.editingRapport = rapport;
    this.formRapport = { ...rapport };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingRapport = null;
    setTimeout(() => {
      this.formRapport = { titre: '', description: '' };
    }, 300);
  }

  saveRapport(): void {
    if (!this.formRapport.titre?.trim() || !this.formRapport.description?.trim()) {
      this.errorMessage = 'Le titre et la description sont obligatoires.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.loading = true;

    if (this.editingRapport?.id) {
      this.rapportService.updateRapport(this.editingRapport.id, this.formRapport).subscribe({
        next: () => {
          this.successMessage = 'Rapport modifié avec succès !';
          this.closeModal();
          this.loadRapports();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: () => this.showError('Erreur lors de la modification.')
      });
    } else {
      this.rapportService.createRapport(this.formRapport as Rapport).subscribe({
        next: () => {
          this.successMessage = 'Rapport créé avec succès !';
          this.closeModal();
          this.loadRapports();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: () => this.showError('Erreur lors de la création.')
      });
    }
  }

  private showError(msg: string): void {
    this.errorMessage = msg;
    this.loading = false;
    setTimeout(() => this.errorMessage = '', 4000);
  }

  deleteRapport(id: number): void {
    if (confirm('Voulez-vous vraiment supprimer ce rapport ?')) {
      this.rapportService.deleteRapport(id).subscribe({
        next: () => {
          this.successMessage = 'Rapport supprimé avec succès';
          this.loadRapports();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: () => this.showError('Impossible de supprimer le rapport.')
      });
    }
  }
}
