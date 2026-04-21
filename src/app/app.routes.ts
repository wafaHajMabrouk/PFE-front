import { Routes } from '@angular/router';
import { RegisterComponent } from './pages/auth/register/register.component';
import { LoginComponent } from './pages/auth/login/login.component';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { AdminComponent } from './pages/dashboards/admin/admin.component';
import { RhComponent } from './pages/dashboards/rh/rh.component';
import { CandidateComponent } from './pages/dashboards/candidate/candidate.component';
import { RecruteurComponent } from './pages/dashboards/recruteur/recruteur.component';
import { RoleGuard } from './core/guards/role.guard';
import { UserListComponent } from './pages/dashboards/admin/users/user-list.component';
import { UserFormComponent } from './pages/dashboards/admin/users/user-form.component';
import { AdminReportsComponent } from './pages/dashboards/admin/reports/admin-reports.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { NotificationsComponent } from './pages/notifications/notifications.component';
import { CandidaturesComponent } from './pages/dashboards/admin/candidatures/candidatures.component';
import { MesCandidaturesComponent } from './pages/dashboards/candidate/mes-candidatures/mes-candidatures.component';
import { OffresComponent } from './pages/dashboards/candidate/offres/offres.component';
import { AdminStatisticsComponent } from './pages/dashboards/admin/statistique/admin-statistics.component';

// Composants pour le recruteur
import { OffreComponent } from './pages/dashboards/recruteur/offres/offre.component';
import { CandidaturesRecruteurComponent } from './pages/dashboards/recruteur/candidatures/candidatures.component';
import { InterviewsRecruteurComponent } from './pages/dashboards/recruteur/interviews/interviews.component';
import{OffresListComponent} from './pages/dashboards/admin/offres/offres-list.component'
// Composants pour le RH (à créer selon votre structure)
import { RhOffresComponent } from './pages/dashboards/rh/offres/rh-offres.component';
import {  RhCandidaturesComponent } from './pages/dashboards/rh/candidatures/rh-candidatures.component';
import { RhInterviewsComponent } from './pages/dashboards/rh/interviews/rh-interviews.component';
import{DashboardComponent}from './pages/dashboards/rh/dashboard/dashboard.component'
import{InterviewsListComponent} from './pages/dashboards/admin/interviews/interviews-list.component'
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [RoleGuard],
    children: [
      // ==================== ADMIN ====================
      {
        path: 'admin',
        component: AdminComponent,
        canActivate: [RoleGuard],
        data: { role: 'ADMIN' }
      },
      {
        path: 'admin/users',
        component: UserListComponent,
        canActivate: [RoleGuard],
        data: { role: 'ADMIN' }
      },
      {
        path: 'admin/statistique',
        component: AdminStatisticsComponent,
        canActivate: [RoleGuard],
        data: { role: 'ADMIN' }
      },
      {
        path: 'admin/users/create',
        component: UserFormComponent,
        canActivate: [RoleGuard],
        data: { role: 'ADMIN' }
      },
      {
        path: 'admin/users/edit/:id',
        component: UserFormComponent,
        canActivate: [RoleGuard],
        data: { role: 'ADMIN' }
      },
      {
        path: 'admin/reports',
        component: AdminReportsComponent,
        canActivate: [RoleGuard],
        data: { role: 'ADMIN' }
      },
      {
        path: 'admin/candidatures',
        component: CandidaturesComponent,
        canActivate: [RoleGuard],
        data: { role: 'ADMIN' }
      },
      {
        path: 'admin/interviews',
        component: InterviewsListComponent ,
        canActivate: [RoleGuard],
        data: { role: 'ADMIN' }
      },
{
        path: 'admin/offres',
        component: OffresListComponent ,
        canActivate: [RoleGuard],
        data: { role: 'ADMIN' }
      },

      // ==================== RH (dashboard intégré) ====================
      {
        path: 'rh',
        component: RhComponent,   // Ce composant affiche son propre dashboard + un router-outlet
        canActivate: [RoleGuard],
        data: { role: 'RH' },
        children: [
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', component: DashboardComponent  },
          // Pas de path '' car le dashboard est géré par RhComponent lui-même
          { path: 'offres', component: RhOffresComponent },
          { path: 'candidatures', component: RhCandidaturesComponent },
          { path: 'interviews', component: RhInterviewsComponent }
        ]
      },

      // ==================== CANDIDAT ====================
      {
        path: 'candidate',
        component: CandidateComponent,
        canActivate: [RoleGuard],
        data: { role: 'CANDIDATE' },
        children: [
          { path: 'mes-candidatures', component: MesCandidaturesComponent },
          { path: 'offres', component: OffresComponent },
          { path: '', redirectTo: 'offres', pathMatch: 'full' }
        ]
      },

      // ==================== RECRUTEUR ====================
      {
        path: 'recruteur',
        component: RecruteurComponent,
        canActivate: [RoleGuard],
        data: { role: 'RECRUTEUR' },
        children: [
          { path: '', redirectTo: 'offres', pathMatch: 'full' },
          { path: 'offres', component: OffreComponent },
          { path: 'candidatures', component: CandidaturesRecruteurComponent },
          { path: 'interviews', component: InterviewsRecruteurComponent }
        ]
      },

      // ==================== COMMUNS ====================
      { path: 'profile', component: ProfileComponent, canActivate: [RoleGuard] },
      { path: 'notifications', component: NotificationsComponent, canActivate: [RoleGuard] }
    ]
  },

  { path: '**', redirectTo: 'login' }
];
