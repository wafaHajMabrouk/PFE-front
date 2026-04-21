import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminStatisticsComponent } from './statistique/admin-statistics.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, AdminStatisticsComponent],
  template: `
    <div class="p-4">
     
      <app-admin-statistics></app-admin-statistics>
    </div>
  `
})
export class AdminComponent {}
