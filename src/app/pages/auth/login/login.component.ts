import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/Services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  credentials = { email: '', password: '' };
  loading = false;
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  login(): void {
    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        const role = response.role;

        // Navigate based on role
        switch (role) {
          case 'ADMIN':
            this.router.navigate(['/admin']);
            break;
          case 'CANDIDATE':
            this.router.navigate(['/candidate']);
            break;
          case 'RECRUTEUR':
            this.router.navigate(['/recruteur']);
            break;
          case 'RH':
            this.router.navigate(['/rh']);
            break;
          default:
            this.router.navigate(['/login']);
        }
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Erreur de connexion';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
