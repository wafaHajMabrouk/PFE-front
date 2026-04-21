import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { OffreService } from '../../../../core/Services/offre.service';
import { Offre } from '../../../../Models/offre.model';

@Component({
  selector: 'app-rh-offres',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './rh-offres.component.html',
  styleUrls: ['./rh-offres.component.css']
})
export class RhOffresComponent implements OnInit {
  offres: Offre[] = [];
  showModal = false;
  modalMode: 'create' | 'edit' = 'create';
  selectedOffreId: number | null = null;
  offreForm: FormGroup;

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

  constructor(
    private fb: FormBuilder,
    private offreService: OffreService
  ) {
    this.offreForm = this.fb.group({
      titre: ['', Validators.required],
      description: ['', Validators.required],
      categorie: ['', Validators.required],
      motCle: ['', Validators.required],
      dateLimite: [''],          // optionnel
      maxCandidatures: [null]    // optionnel
    });
  }

  ngOnInit(): void {
    this.loadOffres();
  }

  loadOffres(): void {
    this.offreService.getAllOffres().subscribe({
      next: (data) => this.offres = data,
      error: (err) => console.error('Erreur chargement offres', err)
    });
  }

  openCreateModal(): void {
    this.offreForm.reset({
      titre: '',
      description: '',
      categorie: '',
      motCle: '',
      dateLimite: '',
      maxCandidatures: null
    });
    this.modalMode = 'create';
    this.selectedOffreId = null;
    this.showModal = true;
  }

  openEditModal(offre: Offre): void {
    this.offreForm.patchValue({
      titre: offre.titre,
      description: offre.description,
      categorie: offre.categorie,
      motCle: offre.motCle,
      dateLimite: offre.dateLimite || '',
      maxCandidatures: offre.maxCandidatures || null
    });
    this.modalMode = 'edit';
    this.selectedOffreId = offre.id!;
    this.showModal = true;
  }

  onSubmit(): void {
    if (this.offreForm.invalid) {
      this.offreForm.markAllAsTouched();
      return;
    }

    // Construction du payload : ne pas envoyer les champs vides
    const formValue = this.offreForm.value;
    const payload: any = {
      titre: formValue.titre,
      description: formValue.description,
      categorie: formValue.categorie,
      motCle: formValue.motCle
    };
    if (formValue.dateLimite) payload.dateLimite = formValue.dateLimite;
    if (formValue.maxCandidatures) payload.maxCandidatures = formValue.maxCandidatures;
    if (this.selectedOffreId) payload.id = this.selectedOffreId;

    if (this.modalMode === 'create') {
      this.offreService.createOffre(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadOffres();
        },
        error: (err) => console.error('Erreur création', err)
      });
    } else if (this.modalMode === 'edit' && this.selectedOffreId) {
      this.offreService.updateOffre(this.selectedOffreId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadOffres();
        },
        error: (err) => console.error('Erreur modification', err)
      });
    }
  }

  onDelete(id: number): void {
    if (confirm('Supprimer cette offre ?')) {
      this.offreService.deleteOffre(id).subscribe({
        next: () => this.loadOffres(),
        error: (err) => console.error('Erreur suppression', err)
      });
    }
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedOffreId = null;
    this.offreForm.reset();
  }
}
