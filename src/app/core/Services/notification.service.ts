// src/app/core/Services/notification.service.ts
import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Client, Message } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export interface Notification {
  id?: number;
  message: string;
  userId: number;
  type: string;          // INFO, SUCCESS, WARNING, ERROR
  readed: boolean;
  dateEnvoi?: string | Date;
  candidatureId?: number;
  interviewId?: number;
}

@Injectable({ providedIn: 'root' })
export class NotificationService implements OnDestroy {
  private apiUrl = 'http://localhost:8090/api/notifications';


  private stompClient?: Client;  // ✅ optionnel
  private notificationSubject = new Subject<Notification>();
  private destroy$ = new Subject<void>();

  constructor(private http: HttpClient) {
    this.initWebSocket();
  }

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  getUserNotifications(): Observable<Notification[]> {
    const userId = localStorage.getItem('userId');
    return this.http.get<Notification[]>(`${this.apiUrl}/user/${userId}`, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap(data => console.log('[NotificationService] Notifications reçues :', data))
    );
  }

  markAsRead(notificationId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${notificationId}/read`, {}, {
      headers: this.getAuthHeaders()
    });
  }

  markAllAsRead(): Observable<any> {
    const userId = localStorage.getItem('userId');
    return this.http.put(`${this.apiUrl}/user/${userId}/read-all`, {}, {
      headers: this.getAuthHeaders()
    });
  }

  onNotification(): Observable<Notification> {
    return this.notificationSubject.asObservable();
  }

  private initWebSocket(): void {
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    this.stompClient = new Client({

      connectHeaders: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      },
      debug: (str) => console.log('[STOMP]', str)
    });

    this.stompClient.onConnect = () => {
      this.stompClient?.subscribe(`/topic/notifications/${userId}`, (message: Message) => {
        const notification: Notification = JSON.parse(message.body);
        this.notificationSubject.next(notification);
      });
    };

    this.stompClient.activate();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.stompClient && this.stompClient.active) {
      this.stompClient.deactivate();
    }
  }

}
