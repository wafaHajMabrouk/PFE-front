import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NotificationService, Notification } from '../../core/Services/notification.service';
import { SidebarService } from '../../core/Services/sidebar.service';
import { WebSocketService } from '../../core/Services/websocket.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html'
})
export class NavbarComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  unreadCount = 0;
  showDropdown = false;
  showUserMenu = false;
  fullName = '';

  private wsSubscription?: Subscription;

  constructor(
    private notificationService: NotificationService,
    private router: Router,
    private sidebarService: SidebarService,
    private webSocketService: WebSocketService
  ) {}

  ngOnInit(): void {
    this.refreshUserInfo();
    this.loadNotifications();

    const userId = localStorage.getItem('userId');
    if (userId) {
      this.webSocketService.connect(parseInt(userId));
      this.wsSubscription = this.webSocketService.getNotifications().subscribe(notif => {
        this.notifications.unshift(notif);
        if (!notif.readed) this.unreadCount++;
      });
    }

    setInterval(() => this.loadNotifications(), 30000);
  }

  private refreshUserInfo(): void {
    const prenom = localStorage.getItem('prenom') || '';
    const nom = localStorage.getItem('nom') || '';
    const email = localStorage.getItem('email') || '';
    this.fullName = (prenom && nom) ? `${prenom} ${nom}` : email;
  }

  getInitials(): string {
    const prenom = localStorage.getItem('prenom') || '';
    const nom = localStorage.getItem('nom') || '';
    const email = localStorage.getItem('email') || '';
    if (prenom) return prenom.charAt(0).toUpperCase();
    if (nom) return nom.charAt(0).toUpperCase();
    if (email) return email.charAt(0).toUpperCase();
    return 'U';
  }

  ngOnDestroy(): void {
    this.wsSubscription?.unsubscribe();
    this.webSocketService.disconnect();
  }

  toggleSidebar() {
    this.sidebarService.toggle();
  }

  loadNotifications() {
    this.notificationService.getUserNotifications().subscribe({
      next: (data) => {
        this.notifications = data;
        this.unreadCount = data.filter(n => !n.readed).length;
      },
      error: (err) => console.error('Erreur chargement notifications', err)
    });
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
    if (this.showDropdown) this.showUserMenu = false;
  }

  toggleUserMenu() {
    this.showUserMenu = !this.showUserMenu;
    if (this.showUserMenu) this.showDropdown = false;
  }

  markAsRead(notif: Notification) {
    if (!notif.readed && notif.id) {
      this.notificationService.markAsRead(notif.id).subscribe(() => {
        notif.readed = true;
        this.unreadCount--;
      });
    }
    this.showDropdown = false;
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.notifications.forEach(n => n.readed = true);
      this.unreadCount = 0;
      this.showDropdown = false;
    });
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  getIcon(type: string): string {
    switch (type) {
      case 'INFO': return 'info';
      case 'SUCCESS': return 'check_circle';
      case 'WARNING': return 'warning';
      case 'ERROR': return 'error';
      default: return 'notifications';
    }
  }
}
