import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserManagementService } from '../../core/Services/user-management.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  user = {
    id: 0,
    nom: '',
    prenom: '',
    email: '',
    role: 'CANDIDATE' as 'ADMIN' | 'RH' | 'CANDIDATE' | 'RECRUTEUR'
  };
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor(private userService: UserManagementService) {}

  ngOnInit(): void {
    this.loadUserProfile();
  }

  loadUserProfile(): void {
    const userId = Number(localStorage.getItem('userId'));
    if (!userId) {
      this.user = {
        id: 0,
        nom: localStorage.getItem('nom') || '',
        prenom: localStorage.getItem('prenom') || '',
        email: localStorage.getItem('email') || '',
        role: this.mapRole(localStorage.getItem('role'))
      };
      return;
    }

    this.loading = true;
    this.userService.getUserById(userId).subscribe({
      next: (data: any) => {
        this.user = {
          id: data.id,
          nom: data.nom || '',
          prenom: data.prenom || '',
          email: data.email || '',
          role: this.mapRole(data.role)
        };
        // Mettre à jour localStorage
        localStorage.setItem('nom', this.user.nom);
        localStorage.setItem('prenom', this.user.prenom);
        localStorage.setItem('email', this.user.email);
        localStorage.setItem('role', this.user.role);
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Impossible de charger votre profil.';
        this.loading = false;
      }
    });
  }

  private mapRole(role: string | null): 'ADMIN' | 'RH' | 'CANDIDATE' | 'RECRUTEUR' {
    const upper = role?.toUpperCase() || '';
    if (upper === 'ADMIN') return 'ADMIN';
    if (upper === 'RH') return 'RH';
    if (upper === 'RECRUTEUR') return 'RECRUTEUR';
    return 'CANDIDATE';
  }

  saveProfile(): void {
    if (!this.user.nom || !this.user.prenom || !this.user.email) {
      this.errorMessage = 'Veuillez remplir tous les champs.';
      setTimeout(() => this.clearMessages(), 3000);
      return;
    }
    if (!this.user.id) {
      this.errorMessage = 'ID utilisateur manquant.';
      setTimeout(() => this.clearMessages(), 3000);
      return;
    }

    this.loading = true;
    this.userService.updateUser(this.user.id, this.user).subscribe({
      next: (updated: any) => {
        this.user = { ...this.user, ...updated, role: this.mapRole(updated.role) };
        localStorage.setItem('nom', this.user.nom);
        localStorage.setItem('prenom', this.user.prenom);
        localStorage.setItem('email', this.user.email);
        localStorage.setItem('role', this.user.role);
        this.successMessage = 'Profil mis à jour.';
        this.loading = false;
        setTimeout(() => this.clearMessages(), 3000);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur lors de la mise à jour.';
        this.loading = false;
        setTimeout(() => this.clearMessages(), 3000);
      }
    });
  }

  changePassword(): void {
    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.errorMessage = 'Tous les champs sont requis.';
      setTimeout(() => this.clearMessages(), 3000);
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      setTimeout(() => this.clearMessages(), 3000);
      return;
    }
    if (!this.user.id) {
      this.errorMessage = 'ID utilisateur manquant.';
      setTimeout(() => this.clearMessages(), 3000);
      return;
    }

    this.loading = true;
    this.userService.changePassword(this.user.id, this.oldPassword, this.newPassword).subscribe({
      next: () => {
        this.successMessage = 'Mot de passe changé.';
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.loading = false;
        setTimeout(() => this.clearMessages(), 3000);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur : ' + (err.error?.message || 'ancien mot de passe incorrect');
        this.loading = false;
        setTimeout(() => this.clearMessages(), 3000);
      }
    });
  }

  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
