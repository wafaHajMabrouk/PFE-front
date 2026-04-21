// src/app/shared/sidebar/sidebar.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarService } from '../../core/Services/sidebar.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  // No external CSS – using Tailwind
})
export class SidebarComponent implements OnInit, OnDestroy {
  role: string | null = null;
  menuItems: { label: string; link: string; icon: string }[] = [];
  sidebarOpen = true;           // default open on large screens
  isMobile = false;

  private subscription = new Subscription();

  // Make service public so template can call close()
  constructor(public sidebarService: SidebarService) {}

  ngOnInit(): void {
    this.role = localStorage.getItem('role');
    this.buildMenu();

    // Sync with service state
    this.subscription.add(
      this.sidebarService.isOpen$.subscribe(open => {
        this.sidebarOpen = open;
      })
    );

    this.checkScreenSize();
  }

  private buildMenu(): void {
    switch (this.role) {
      case 'ADMIN':
        this.menuItems = [
          { label: 'Dashboard', link: '/admin/statistique', icon: 'dashboard' },
          { label: 'Candidatures', link: '/admin/candidatures', icon: 'work' },
          { label: 'Utilisateurs', link: '/admin/users', icon: 'people' },
           { label: 'Offres', link: '/admin/offres', icon: 'business_center' },
    { label: 'Entretiens', link: '/admin/interviews', icon: 'event' },

        ];
        break;

      case 'RH':
        this.menuItems = [
          { label: 'Dashboard', link: '/rh', icon: 'dashboard' },
          { label: 'Offres', link: '/rh/offres', icon: 'business_center' },
          { label: 'Candidatures', link: '/rh/candidatures', icon: 'assignment' },
          { label: 'Entretiens', link: '/rh/interviews', icon: 'calendar_today' },
          { label: 'Rapports', link: '/rh/reports', icon: 'bar_chart' }
        ];
        break;

      case 'RECRUTEUR':
        this.menuItems = [
          { label: 'Dashboard', link: '/recruteur', icon: 'dashboard' },
          { label: 'Mes offres', link: '/recruteur/offres', icon: 'work' },
          { label: 'Candidatures', link: '/recruteur/candidatures', icon: 'people' },
          { label: 'Entretiens', link: '/recruteur/interviews', icon: 'event' }
        ];
        break;

      case 'CANDIDATE':
        this.menuItems = [
          { label: 'Dashboard', link: '/candidate', icon: 'dashboard' },
          { label: 'Mes candidatures', link: '/candidate/mes-candidatures', icon: 'assignment' },
          { label: 'Offres', link: '/candidate/offres', icon: 'work_outline' },

        ];
        break;

      default:
        this.menuItems = [{ label: 'Dashboard', link: '/dashboard', icon: 'dashboard' }];
    }
  }

  checkScreenSize() {
    this.isMobile = window.innerWidth < 1024;
    if (this.isMobile) {
      this.sidebarService.close();
    } else {
      this.sidebarService.open();
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
