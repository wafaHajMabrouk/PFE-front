// src/app/features/rh/interviews/rh-interviews.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventInput } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';

import { InterviewService } from '../../../../core/Services/interview.service';
import { Interview } from '../../../../Models/interview.model';

@Component({
  selector: 'app-rh-interviews',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FullCalendarModule],
  templateUrl: './rh-interviews.component.html',
  styleUrls: ['./rh-interviews.component.css']
})
export class RhInterviewsComponent implements OnInit {

  calendarOptions: CalendarOptions = {};
  calendarEvents: EventInput[] = [];
  showModal = false;

  candidates: any[] = [];
  recruteurs: any[] = [];
  private candidatesLoaded = false;
  private recruteursLoaded = false;

  interviewForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private interviewService: InterviewService
  ) {
    this.interviewForm = this.fb.group({
      candidatureId: [null, Validators.required],
      recruteurId: [null, Validators.required],
      type: ['TECHNIQUE', Validators.required],
      dateHeure: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadAcceptedCandidates();
    this.loadRecruteurs();
    this.initializeCalendar();
  }

  loadAcceptedCandidates(): void {
    this.interviewService.getAcceptedCandidates().subscribe({
      next: (data) => {
        this.candidates = data || [];
        console.log('✅ Candidats acceptés :', this.candidates);
        this.candidatesLoaded = true;
        this.tryLoadInterviews();
      },
      error: (err) => {
        console.error('❌ Erreur chargement candidats acceptés', err);
        this.candidatesLoaded = true;
        this.tryLoadInterviews();
        alert('Impossible de charger les candidats acceptés. Vérifiez candidate-service (8089).');
      }
    });
  }

  loadRecruteurs(): void {
    this.interviewService.getRecruteurs().subscribe({
      next: (data) => {
        this.recruteurs = data || [];
        console.log('✅ Recruteurs :', this.recruteurs);
        this.recruteursLoaded = true;
        this.tryLoadInterviews();
      },
      error: (err) => {
        console.error('❌ Erreur chargement recruteurs', err);
        this.recruteursLoaded = true;
        this.tryLoadInterviews();
        alert('Impossible de charger les recruteurs. Vérifiez auth-service (8087).');
      }
    });
  }

  private tryLoadInterviews(): void {
    if (this.candidatesLoaded && this.recruteursLoaded) {
      this.loadInterviews();
    }
  }

  loadInterviews(): void {
    this.interviewService.getInterviews().subscribe({
      next: (interviews: Interview[]) => {
        this.calendarEvents = interviews.map(interview => ({
          id: interview.id?.toString(),
          title: `${this.getCandidateDisplayName(interview)} - ${interview.type} (${this.getRecruteurDisplayName(interview)})`,
          start: interview.dateHeure,
          end: new Date(new Date(interview.dateHeure).getTime() + 3600000),
          backgroundColor: this.getStatusColor(interview.statut || 'PLANIFIE'),
          extendedProps: { interview }
        }));
        console.log('✅ Entretiens chargés :', this.calendarEvents);
      },
      error: (err) => console.error('❌ Erreur chargement entretiens', err)
    });
  }

  private getCandidateDisplayName(interview: Interview): string {
    // 1. Priorité au nom fourni par le backend (enrichi)
    if (interview.candidateName) return interview.candidateName;
    // 2. Recherche dans la liste locale des candidats acceptés
    const candidate = this.candidates.find(c => c.candidatureId === interview.candidatureId);
    if (candidate) {
      // Si le candidat a un nom (peut venir d'ailleurs), on l'utilise
      return candidate.candidateName || candidate.name || `Candidat #${interview.candidatureId}`;
    }
    return `Candidat #${interview.candidatureId ?? '?'}`;
  }

  private getRecruteurDisplayName(interview: Interview): string {
    // 1. Priorité au nom fourni par le backend (enrichi)
    if (interview.recruteurName) return interview.recruteurName;
    // 2. Recherche dans la liste locale des recruteurs
    const recruteur = this.recruteurs.find(r => (r.recruteurId || r.id) === interview.recruteurId);
    if (recruteur) {
      // Construction du nom complet à partir des champs typiques d'auth-service
      if (recruteur.prenom && recruteur.nom) return `${recruteur.prenom} ${recruteur.nom}`;
      if (recruteur.nom) return recruteur.nom;
      if (recruteur.prenom) return recruteur.prenom;
      if (recruteur.recruteurName) return recruteur.recruteurName;
      if (recruteur.name) return recruteur.name;
      if (recruteur.fullName) return recruteur.fullName;
      if (recruteur.username) return recruteur.username;
    }
    return `Recruteur #${interview.recruteurId ?? '?'}`;
  }

  initializeCalendar(): void {
    this.calendarOptions = {
      plugins: [dayGridPlugin, interactionPlugin, timeGridPlugin],
      initialView: 'timeGridWeek',
      locale: 'fr',
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,timeGridDay'
      },
      hiddenDays: [0, 6],
      slotMinTime: '08:00:00',
      slotMaxTime: '17:00:00',
      allDaySlot: false,
      selectable: true,
      eventTimeFormat: {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      },
      select: (info) => {
        this.interviewForm.patchValue({
          dateHeure: this.formatDateForInput(info.start)
        });
        this.showModal = true;
      },
      eventClick: (info) => {
        if (confirm('Supprimer cet entretien ?')) {
          this.onDelete(info.event.id);
        }
      }
    };
  }

  formatDateForInput(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  getStatusColor(statut: string): string {
    const colors: Record<string, string> = {
      'PLANIFIE': '#3b82f6',
      'EN_COURS': '#fbbf24',
      'TERMINE': '#10b981',
      'ANNULE': '#ef4444',
      'REPORTE': '#8b5cf6'
    };
    return colors[statut] || '#6b7280';
  }

  onCreate(): void {
    if (this.interviewForm.invalid) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const formValue = this.interviewForm.value;
    const newInterview: Interview = {
      candidatureId: Number(formValue.candidatureId),
      recruteurId: Number(formValue.recruteurId),
      type: formValue.type,
      statut: 'PLANIFIE',
      dateHeure: formValue.dateHeure
    };

    console.log('📤 Envoi création entretien :', newInterview);

    this.interviewService.createInterview(newInterview).subscribe({
      next: (created) => {
        alert(`✅ Entretien créé (ID: ${created.id})`);
        this.closeModal();
        this.loadInterviews();
      },
      error: (err) => {
        console.error('❌ Erreur création :', err);
        let errorMsg = 'Erreur inconnue';
        if (err.error && typeof err.error === 'string') errorMsg = err.error;
        else if (err.error?.message) errorMsg = err.error.message;
        else if (err.message) errorMsg = err.message;
        alert(`❌ Échec création : ${errorMsg}`);
      }
    });
  }

  onDelete(id: string | number): void {
    this.interviewService.deleteInterview(Number(id)).subscribe({
      next: () => {
        alert('🗑️ Entretien supprimé');
        this.loadInterviews();
      },
      error: (err) => {
        console.error('❌ Erreur suppression :', err);
        alert('Erreur lors de la suppression');
      }
    });
  }

  closeModal(): void {
    this.showModal = false;
    this.interviewForm.reset();
    this.interviewForm.patchValue({ type: 'TECHNIQUE' });
  }
}
