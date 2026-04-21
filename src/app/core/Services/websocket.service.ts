// src/app/core/Services/websocket.service.ts
import { Injectable } from '@angular/core';
import { Client } from '@stomp/stompjs';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private stompClient: Client | null = null;
  private notificationSubject = new Subject<any>();

  connect(userId: number) {
    this.stompClient = new Client({
      // Use the correct port (8090) and the same endpoint as the backend
      brokerURL: `ws://localhost:8090/ws`,   
      reconnectDelay: 5000,
      onConnect: () => {
        console.log('WebSocket connecté');
        this.stompClient!.subscribe(`/topic/notifications/${userId}`, (message) => {
          const notification = JSON.parse(message.body);
          this.notificationSubject.next(notification);
        });
      },
      onStompError: (frame) => console.error('STOMP error', frame),
    });
    this.stompClient.activate();
  }

  disconnect() {
    this.stompClient?.deactivate();
  }

  getNotifications() {
    return this.notificationSubject.asObservable();
  }
}
