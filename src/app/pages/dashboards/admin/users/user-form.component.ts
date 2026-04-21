// user-form.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { UserManagementService } from '../../../../core/Services/user-management.service';
import { User } from '../../../../Models/user.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.css']
})
export class UserFormComponent implements OnInit {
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
  isEditMode = false;
  loading = false;
  errorMessage = '';

  constructor(
    private userService: UserManagementService,
    private route: ActivatedRoute,
    public router: Router   // rendre public pour l'utiliser dans le template
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.loadUser(+id);
    }
  }

  loadUser(id: number): void {
    this.loading = true;
    this.userService.getUserById(id).subscribe({
      next: (data) => {
        this.user = data;
        this.user.password = ''; // ne pas afficher le mot de passe
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement utilisateur', err);
        this.errorMessage = 'Impossible de charger l\'utilisateur.';
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    this.loading = true;
    this.errorMessage = '';

    const userToSend = { ...this.user };
    if (!this.isEditMode) {
      if (!userToSend.password) {
        this.errorMessage = 'Le mot de passe est obligatoire.';
        this.loading = false;
        return;
      }
    } else {
      // En édition, on peut omettre le mot de passe
      if (!userToSend.password) {
        delete userToSend.password; // maintenant la propriété est optionnelle
      }
    }

    const request = this.isEditMode
      ? this.userService.updateUser(this.user.id!, userToSend)
      : this.userService.createUser(userToSend);

    request.subscribe({
      next: () => {
        this.router.navigate(['/admin/users']);
      },
      error: (err) => {
        console.error('Erreur sauvegarde', err);
        this.errorMessage = 'Erreur lors de la sauvegarde.';
        this.loading = false;
      }
    });
  }

  onRoleChange(): void {
    // réinitialisation des champs selon le rôle (comme dans le register)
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
  }
}
