import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FullCalendarModule, FullCalendarComponent } from '@fullcalendar/angular';
import { CalendarOptions, EventClickArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

import { InterviewService } from '../../../../core/Services/interview.service';
import { Interview } from '../../../../Models/interview.model';

@Component({
  selector: 'app-interviews-recruteur',
  standalone: true,
  imports: [CommonModule, FormsModule, FullCalendarModule],
  templateUrl: './interviews.component.html',
  styleUrls: ['./interviews.component.css']
})
export class InterviewsRecruteurComponent implements OnInit {

  @ViewChild('fullcalendar') calendarComponent!: FullCalendarComponent;

  interviews: Interview[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';

  showEvalModal = false;
  selectedInterview: Interview | null = null;

  evalFormData = {
    score: null as number | null,
    feedback: ''
  };

  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: 'timeGridWeek',
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay'
    },
    locale: 'fr',
    height: 'auto',
    hiddenDays: [0, 6],
    slotMinTime: '08:00:00',
    slotMaxTime: '17:00:00',
    scrollTime: '08:00:00',
    slotDuration: '00:30:00',
    allDaySlot: false,
    selectable: false,
    editable: false,
    nowIndicator: true,
    eventClick: this.handleEventClick.bind(this),
    dateClick: () => {
      this.errorMessage = "❌ Vous ne pouvez pas ajouter d'entretien";
      setTimeout(() => this.errorMessage = '', 3000);
    },
    events: []
  };

  constructor(private interviewService: InterviewService) {}

  ngOnInit(): void {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      this.errorMessage = 'Utilisateur non connecté';
      return;
    }
    this.loadInterviews(Number(userId));
  }

  loadInterviews(recruteurId: number): void {
    this.loading = true;
    this.interviewService.getInterviewsByRecruteur(recruteurId).subscribe({
      next: (data) => {
        this.interviews = data || [];
        this.updateCalendarEvents();
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Erreur chargement interviews';
        this.loading = false;
      }
    });
  }

  updateCalendarEvents(): void {
    if (!this.calendarComponent) return;
    const calendarApi = this.calendarComponent.getApi();
    calendarApi.removeAllEvents();

    this.interviews
      .filter(i => {
        const date = new Date(i.dateHeure);
        const day = date.getDay();
        const hour = date.getHours();
        return day >= 1 && day <= 5 && hour >= 8 && hour < 17;
      })
      .forEach(i => {
        const scoreText = i.score != null ? ` ⭐ ${i.score}` : '';
        calendarApi.addEvent({
          id: i.id?.toString(),
          title: `${i.candidateName || 'Candidat'} - ${i.type}${scoreText}`,
          start: new Date(i.dateHeure),
          color: this.getEventColor(i),
          extendedProps: i
        });
      });
  }

  getEventColor(interview: Interview): string {
    if (interview.score != null) {
      return interview.score >= 70 ? '#10b981' : '#ef4444';
    }
    switch (interview.statut) {
      case 'PLANIFIEE': return '#3b82f6';
      case 'TERMINEE': return '#6366f1';
      case 'ANNULEE': return '#ef4444';
      default: return '#6b7280';
    }
  }

  handleEventClick(info: EventClickArg): void {
    const interview = info.event.extendedProps as Interview;
    this.openEvalModal(interview);
  }

  openEvalModal(interview: Interview): void {
    this.selectedInterview = interview;
    this.evalFormData.score = interview.score ?? null;
    this.evalFormData.feedback = interview.feedback ?? '';
    this.showEvalModal = true;
  }

  closeEvalModal(): void {
    this.showEvalModal = false;
    this.selectedInterview = null;
    this.evalFormData = { score: null, feedback: '' };
  }

  saveEvaluation(): void {
    if (!this.selectedInterview) return;

    const { score, feedback } = this.evalFormData;

    if (score == null || score < 0 || score > 100) {
      this.errorMessage = 'Score invalide (0-100)';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.interviewService.evaluateInterview(
      this.selectedInterview.id!,
      score,
      feedback
    ).subscribe({
      next: (updated) => {
        const index = this.interviews.findIndex(i => i.id === updated.id);
        if (index !== -1) this.interviews[index] = updated;

        this.updateCalendarEvents();
        this.successMessage = '✅ Évaluation enregistrée';
        this.closeEvalModal();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.errorMessage = 'Erreur lors de l’évaluation';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }
}
