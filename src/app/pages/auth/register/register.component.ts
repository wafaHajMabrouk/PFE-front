// src/app/pages/auth/register/register.component.ts
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/Services/auth.service';
import { User } from '../../../Models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  user: User = {
    nom: '',
    prenom: '',
    email: '',
    password: '',
    role: 'CANDIDATE',
    adresse: '',
    competences: '',
    niveauExperience: '',
    departement: '',
    niveauResponsabilite: '',
    entreprise: '',
    poste: '',
    siteEntreprise: ''
  };

  loading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  private validateCommonFields(): string | null {
    if (!this.user.nom?.trim()) return 'Le nom est obligatoire.';
    if (!this.user.prenom?.trim()) return 'Le prénom est obligatoire.';
    if (!this.user.email?.trim()) return 'L\'email est obligatoire.';
    if (!this.user.password?.trim()) return 'Le mot de passe est obligatoire.';
    return null;
  }

  private validateRoleFields(): string | null {
    switch (this.user.role) {
      case 'ADMIN':
        if (!this.user.departement?.trim()) return 'Le département est obligatoire pour un administrateur.';
        break;
      case 'CANDIDATE':
        if (!this.user.adresse?.trim()) return 'L\'adresse est obligatoire pour un candidat.';
        if (!this.user.competences?.trim()) return 'Les compétences sont obligatoires pour un candidat.';
        if (!this.user.niveauExperience?.trim()) return 'Le niveau d\'expérience est obligatoire pour un candidat.';
        break;
      case 'RH':
        if (!this.user.departement?.trim()) return 'Le département est obligatoire pour un RH.';
        if (!this.user.niveauResponsabilite?.trim()) return 'Le niveau de responsabilité est obligatoire pour un RH.';
        break;
      case 'RECRUTEUR':
        if (!this.user.entreprise?.trim()) return 'L\'entreprise est obligatoire pour un recruteur.';
        if (!this.user.poste?.trim()) return 'Le poste est obligatoire pour un recruteur.';
        if (!this.user.siteEntreprise?.trim()) return 'Le site de l\'entreprise est obligatoire pour un recruteur.';
        break;
    }
    return null;
  }

  register(): void {
    this.loading = true;
    this.errorMessage = '';

    const commonError = this.validateCommonFields();
    if (commonError) {
      this.errorMessage = commonError;
      this.loading = false;
      return;
    }

    const roleError = this.validateRoleFields();
    if (roleError) {
      this.errorMessage = roleError;
      this.loading = false;
      return;
    }

    // Construction du payload EXACT (comme Postman)
    const basePayload = {
      nom: this.user.nom,
      prenom: this.user.prenom,
      email: this.user.email,
      password: this.user.password,
      role: this.user.role
    };

    let payload: any;

    switch (this.user.role) {
      case 'CANDIDATE':
        payload = {
          ...basePayload,
          adresse: this.user.adresse,
          competences: this.user.competences,
          niveauExperience: this.user.niveauExperience
        };
        break;
      case 'RECRUTEUR':
        payload = {
          ...basePayload,
          entreprise: this.user.entreprise,
          poste: this.user.poste,
          siteEntreprise: this.user.siteEntreprise
        };
        break;
      case 'RH':
        payload = {
          ...basePayload,
          departement: this.user.departement,
          niveauResponsabilite: this.user.niveauResponsabilite
        };
        break;
      case 'ADMIN':
        payload = {
          ...basePayload,
          departement: this.user.departement
        };
        break;
      default:
        payload = basePayload;
    }

    console.log('📦 Payload final :', payload);

    this.authService.register(payload).subscribe({
      next: (response) => {
        console.log('✅ Inscription réussie', response);
        alert('Inscription réussie !');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error('❌ Erreur HTTP :', err);
        if (err.status === 400) {
          const backendMsg = err.error?.message || err.error;
          this.errorMessage = `Données invalides : ${backendMsg}`;
        } else {
          this.errorMessage = 'Erreur serveur. Réessayez plus tard.';
        }
        this.loading = false;
      }
    });
  }

  onRoleChange(): void {
    // Réinitialiser les champs spécifiques
    switch (this.user.role) {
      case 'CANDIDATE':
        this.user.departement = '';
        this.user.niveauResponsabilite = '';
        this.user.entreprise = '';
        this.user.poste = '';
        this.user.siteEntreprise = '';
        break;
      case 'RECRUTEUR':
        this.user.adresse = '';
        this.user.competences = '';
        this.user.niveauExperience = '';
        this.user.departement = '';
        this.user.niveauResponsabilite = '';
        break;
      case 'RH':
        this.user.adresse = '';
        this.user.competences = '';
        this.user.niveauExperience = '';
        this.user.entreprise = '';
        this.user.poste = '';
        this.user.siteEntreprise = '';
        break;
      case 'ADMIN':
        this.user.adresse = '';
        this.user.competences = '';
        this.user.niveauExperience = '';
        this.user.entreprise = '';
        this.user.poste = '';
        this.user.siteEntreprise = '';
        this.user.niveauResponsabilite = '';
        break;
    }
    this.errorMessage = '';
  }
}
