import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription, interval, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { LineChartComponent } from './line-chart.component';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { DashboardService } from '../../../../core/Services/dashboard.service';
import { InterviewService } from '../../../../core/Services/interview.service';
import { CandidatureService } from '../../../../core/Services/candidature.service';
import { DashboardStats } from '../../../../Models/dashboard-stats.model';
import { Rapport } from '../../../../Models/rapport.model';
import { Interview } from '../../../../Models/interview.model';
import { Candidature } from '../../../../Models/candidature.model';

@Component({
  selector: 'app-admin-statistics',
  standalone: true,
  imports: [CommonModule, FormsModule, LineChartComponent, BaseChartDirective],
  templateUrl: './admin-statistics.component.html'
})
export class AdminStatisticsComponent implements OnInit, OnDestroy {

  today: Date = new Date();
  currentTime: string = '';
  private timeSubscription?: Subscription;

  stats: DashboardStats = {
    totalCandidatures: 0,
    candidaturesNouvelles: 0,
    candidaturesAcceptees: 0,
    entretiensPlanifies: 0,
    offresOuvertes: 0,
    offresFermees: 0,
    notificationsEnvoyees: 0
  };

  rapports: Rapport[] = [];
  newRapport: Rapport = { titre: '', description: '' };
  upcomingInterviews: Interview[] = [];
  recentCandidates: Candidature[] = [];
  recentNotifications: { message: string; time: string; color: string }[] = [];

  objectives = [
    { label: 'Recrutement', current: 0, target: 50, percent: 0, color: '#6366f1' },
    { label: 'Entretiens', current: 0, target: 20, percent: 0, color: '#f97316' },
    { label: 'Rapports', current: 0, target: 15, percent: 0, color: '#22c55e' }
  ];

  // Données du graphique linéaire
  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
    datasets: [
      { data: [], label: 'Candidatures', borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.05)', fill: true, tension: 0.4 },
      { data: [], label: 'Nouveaux', borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.05)', fill: true, tension: 0.4 },
      { data: [], label: 'Entretiens', borderColor: '#f97316', backgroundColor: 'rgba(249,115,22,0.05)', fill: true, tension: 0.4 },
      { data: [], label: 'Notifications', borderColor: '#ec4899', backgroundColor: 'rgba(236,72,153,0.05)', fill: true, tension: 0.4 }
    ]
  };

  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      tooltip: { mode: 'index', intersect: false },
      legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 8, font: { size: 11 } } }
    },
    scales: { y: { beginAtZero: true, grid: { color: '#e5e7eb' } }, x: { grid: { display: false } } },
    elements: { line: { borderWidth: 2 }, point: { radius: 3, hoverRadius: 5, backgroundColor: 'white', borderWidth: 2 } },
    animation: { duration: 800 }
  };

  // Données du donut (répartition des candidatures) - initialisées avec des valeurs par défaut
  pieChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: ['Acceptées', 'En attente', 'Rejetées'],
    datasets: [{ data: [0, 0, 0], backgroundColor: ['#22c55e', '#f97316', '#ef4444'], hoverOffset: 8 }]
  };
  pieChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { font: { size: 11 } } } }
  };

  private subscriptions: Subscription = new Subscription();

  constructor(
    private dashboardService: DashboardService,
    private interviewService: InterviewService,
    private candidatureService: CandidatureService
  ) {}

  ngOnInit(): void {
    this.updateTime();
    this.timeSubscription = interval(60000).subscribe(() => this.updateTime());
    this.loadAllData();
  }

  updateTime(): void {
    this.currentTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  loadAllData(): void {
    this.subscriptions.add(
      forkJoin({
        stats: this.dashboardService.getStats().pipe(catchError(() => of(this.stats))),
        rapports: this.dashboardService.getRapports().pipe(catchError(() => of([]))),
        interviews: this.interviewService.getInterviews().pipe(catchError(() => of([]))),
        candidatures: this.candidatureService.getCandidatures().pipe(catchError(() => of([])))
      }).subscribe({
        next: ({ stats, rapports, interviews, candidatures }) => {
          this.stats = stats;
          this.rapports = rapports;
          this.upcomingInterviews = interviews.slice(0, 3);
          this.recentCandidates = candidatures.slice(0, 5);

          this.updateObjectives();
          this.updateLineChart();
          this.updatePieChart();      // 🔥 Mise à jour du donut
          this.generateNotifications();
        },
        error: (err) => console.error('Erreur chargement global:', err)
      })
    );
  }

  private updateObjectives(): void {
    this.objectives[0].current = this.stats.totalCandidatures;
    this.objectives[0].percent = Math.min(100, Math.round((this.stats.totalCandidatures / 50) * 100));
    this.objectives[1].current = this.stats.entretiensPlanifies;
    this.objectives[1].percent = Math.min(100, Math.round((this.stats.entretiensPlanifies / 20) * 100));
    this.objectives[2].current = this.rapports.length;
    this.objectives[2].percent = Math.min(100, Math.round((this.rapports.length / 15) * 100));
  }

  private updateLineChart(): void {
    const total = this.stats.totalCandidatures || 30;
    const nouveaux = this.stats.candidaturesNouvelles || 15;
    const entretiens = this.stats.entretiensPlanifies || 10;
    const notifs = this.stats.notificationsEnvoyees || 8;

    this.lineChartData = {
      ...this.lineChartData,
      datasets: [
        { ...this.lineChartData.datasets[0], data: this.generateRealisticCurve(total) },
        { ...this.lineChartData.datasets[1], data: this.generateRealisticCurve(nouveaux) },
        { ...this.lineChartData.datasets[2], data: this.generateRealisticCurve(entretiens) },
        { ...this.lineChartData.datasets[3], data: this.generateRealisticCurve(notifs) }
      ]
    };
  }

  private generateRealisticCurve(maxValue: number): number[] {
    const months = 12;
    const curve: number[] = [];
    let current = 0;
    for (let i = 0; i < months; i++) {
      const target = (maxValue * (i + 1)) / months;
      let step = (target - current) * (0.5 + Math.random() * 0.5);
      step = Math.max(1, Math.min(step, maxValue * 0.2));
      current = Math.min(maxValue, current + step);
      curve.push(Math.round(current));
    }
    return curve.map((val, idx) => {
      if (idx === 0) return val;
      const variation = Math.floor(Math.random() * (maxValue * 0.08)) - (maxValue * 0.04);
      let newVal = val + variation;
      newVal = Math.max(0, Math.min(maxValue, newVal));
      return Math.round(newVal);
    });
  }

  // 🔥 Mise à jour du donut avec des valeurs par défaut si les stats sont vides
  private updatePieChart(): void {
    let accepted = this.stats.candidaturesAcceptees ?? 0;
    let pending = this.stats.candidaturesNouvelles ?? 0;
    let rejected = (this.stats.totalCandidatures ?? 0) - accepted - pending;
    if (rejected < 0) rejected = 0;

    // Si toutes les valeurs sont nulles, on met des données factices pour que le graphique s'affiche
    if (accepted === 0 && pending === 0 && rejected === 0) {
      accepted = 1;
      pending = 1;
      rejected = 1;
    }

    this.pieChartData = {
      ...this.pieChartData,
      datasets: [{ ...this.pieChartData.datasets[0], data: [accepted, pending, rejected] }]
    };
    console.log('📊 Donut mis à jour :', [accepted, pending, rejected]);
  }

  private generateNotifications(): void {
    const notifs: { message: string; time: string; color: string }[] = [];
    if (this.stats.candidaturesNouvelles > 0) {
      notifs.push({ message: `${this.stats.candidaturesNouvelles} nouvelle(s) candidature(s) reçue(s)`, time: 'Aujourd\'hui', color: 'blue' });
    }
    if (this.stats.entretiensPlanifies > 0) {
      notifs.push({ message: `${this.stats.entretiensPlanifies} entretien(s) planifié(s) à venir`, time: 'Cette semaine', color: 'green' });
    }
    if (this.rapports.length > 0) {
      notifs.push({ message: `${this.rapports.length} rapport(s) disponible(s)`, time: 'Dernier ajout récent', color: 'orange' });
    }
    if (notifs.length === 0) {
      notifs.push({ message: 'Aucune nouvelle activité', time: 'Maintenant', color: 'gray' });
    }
    this.recentNotifications = notifs.slice(0, 3);
  }

  createRapport(): void {
    if (!this.newRapport.titre?.trim()) return;
    this.subscriptions.add(
      this.dashboardService.createRapport(this.newRapport).subscribe({
        next: (created) => {
          this.rapports = [created, ...this.rapports];
          this.newRapport = { titre: '', description: '' };
          this.updateObjectives();
          this.generateNotifications();
        },
        error: (err) => console.error(err)
      })
    );
  }

  deleteRapport(id?: number): void {
    if (!id) return;
    if (!confirm('Supprimer ce rapport ?')) return;
    this.subscriptions.add(
      this.dashboardService.deleteRapport(id).subscribe({
        next: () => {
          this.rapports = this.rapports.filter(r => r.id !== id);
          this.updateObjectives();
          this.generateNotifications();
        },
        error: (err) => console.error(err)
      })
    );
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'ACCEPTEE': return 'bg-green-100 text-green-700';
      case 'REJETEE': return 'bg-red-100 text-red-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  }

  getCircleMetrics(percent: number): { dasharray: string; dashoffset: string } {
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    return {
      dasharray: circumference.toString(),
      dashoffset: (circumference * (1 - percent / 100)).toString()
    };
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    if (this.timeSubscription) this.timeSubscription.unsubscribe();
  }
}
