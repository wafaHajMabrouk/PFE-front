import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { DashboardService } from '../../../../core/Services/dashboard.service';
import { DashboardStats } from '../../../../Models/dashboard-stats.model';

import {
  Chart,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

Chart.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, AfterViewInit {

  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;

  chart: Chart | null = null;

  stats: DashboardStats = {
    totalCandidatures: 0,
    candidaturesNouvelles: 0,
    candidaturesAcceptees: 0,
    entretiensPlanifies: 0,
    offresOuvertes: 0,
    offresFermees: 0,
    notificationsEnvoyees: 0
  };

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadStats();
  }

  ngAfterViewInit(): void {}

  loadStats(): void {
    this.dashboardService.getStats().subscribe({
      next: (data) => {
        this.stats = { ...this.stats, ...data };

        setTimeout(() => {
          this.createChart();
        });
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  createChart(): void {

    const ctx = this.chartCanvas.nativeElement.getContext('2d');

    if (!ctx) return;

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Statistiques globales'],
        datasets: [
          {
            label: 'Total Candidatures',
            data: [this.stats.totalCandidatures],
            borderColor: '#4f46e5',
            tension: 0.4
          },
          {
            label: 'Acceptées',
            data: [this.stats.candidaturesAcceptees],
            borderColor: '#22c55e',
            tension: 0.4
          },
          {
            label: 'Nouvelles',
            data: [this.stats.candidaturesNouvelles],
            borderColor: '#f59e0b',
            tension: 0.4
          },
          {
            label: 'Entretiens',
            data: [this.stats.entretiensPlanifies],
            borderColor: '#a855f7',
            tension: 0.4
          },
          {
            label: 'Ouvertes',
            data: [this.stats.offresOuvertes],
            borderColor: '#38bdf8',
            tension: 0.4
          },
          {
            label: 'Fermées',
            data: [this.stats.offresFermees],
            borderColor: '#ef4444',
            tension: 0.4
          },
          {
            label: 'Notifications',
            data: [this.stats.notificationsEnvoyees],
            borderColor: '#6b7280',
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: true
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }

  formatNumber(num: number | null | undefined): string {
    return (num ?? 0).toLocaleString('fr-FR');
  }
}
