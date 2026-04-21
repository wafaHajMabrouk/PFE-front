// src/app/core/guards/role.guard.ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '../Services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    // Si ce n'est pas le navigateur, on refuse l'accès (redirection vers login)
    if (!isPlatformBrowser(this.platformId)) {
      // Sur le serveur, on ne peut pas vérifier, on redirige vers login
      this.router.navigate(['/login']);
      return false;
    }

    const expectedRole = route.data['role'];
    const userRole = localStorage.getItem('role');

    if (this.authService.isLoggedIn()) {
      if (!expectedRole || userRole === expectedRole) {
        return true;
      }
      // Si le rôle ne correspond pas, redirige vers son propre tableau de bord
      const redirectPath = userRole ? `/${userRole.toLowerCase()}` : '/login';
      this.router.navigate([redirectPath]);
      return false;
    }

    this.router.navigate(['/login']);
    return false;
  }
}
