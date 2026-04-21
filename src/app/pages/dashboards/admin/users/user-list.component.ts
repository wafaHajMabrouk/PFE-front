import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { UserManagementService } from '../../../../core/Services/user-management.service';
import { User } from '../../../../Models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit {
  users: User[] = [];
  loading = false;
  errorMessage = '';
  currentUserId: number | null = null;

  constructor(
    private userService: UserManagementService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUserId = Number(localStorage.getItem('userId'));
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getUsers().subscribe({
      next: (data) => {
        // Filtre : exclure les administrateurs et l'utilisateur connecté
        this.users = data.filter(user =>
          user.role?.toUpperCase() !== 'ADMIN' &&      // exclure tous les admins
          user.id !== this.currentUserId               // exclure l'utilisateur courant
        );
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement utilisateurs', err);
        this.errorMessage = 'Impossible de charger la liste des utilisateurs.';
        this.loading = false;
      }
    });
  }

  editUser(id: number): void {
    this.router.navigate(['/admin/users/edit', id]);
  }

  deleteUser(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          this.loadUsers();
        },
        error: (err) => {
          console.error('Erreur suppression', err);
          this.errorMessage = 'Impossible de supprimer cet utilisateur.';
        }
      });
    }
  }

  createUser(): void {
    this.router.navigate(['/admin/users/create']);
  }

  getRoleLabel(role: string): string {
    switch (role?.toUpperCase()) {
      case 'ADMIN': return 'Administrateur';
      case 'RH': return 'Ressources Humaines';
      case 'RECRUTEUR': return 'Recruteur';
      case 'CANDIDATE': return 'Candidat';
      default: return role || 'Inconnu';
    }
  }
  approveUser(id: number): void {
  this.userService.approveUser(id).subscribe({
    next: () => this.loadUsers(),
    error: err => console.error(err)
  });
}

rejectUser(id: number): void {
  this.userService.rejectUser(id).subscribe({
    next: () => this.loadUsers(),
    error: err => console.error(err)
  });
}
}
