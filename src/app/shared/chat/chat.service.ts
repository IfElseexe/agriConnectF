import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { io } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../auth/auth';
import { Chat } from '../../models/chat.model';
import { Message } from '../../models/message.model';
import { API_URL } from '../backend';

@Injectable({ providedIn: 'root' })
export class ChatService {
  constructor(private http: HttpClient, private auth: AuthService) {}

  getChats(): Observable<Chat[]> {
    return this.http.get<Chat[]>(`${API_URL}/chat-rooms`);
  }

  /** Opens the chat with this user, creating it the first time. */
  openChat(otherUserId: string): Observable<Chat> {
    return this.http.post<Chat>(`${API_URL}/chat-rooms`, { otherUserId });
  }

  getMessages(chatId: string): Observable<Message[]> {
    return this.http.get<Message[]>(`${API_URL}/messages/${chatId}`);
  }

  sendMessage(chatId: string, message: string): Observable<Message> {
    return this.http.post<Message>(`${API_URL}/messages`, { chatRoomId: chatId, message });
  }

  /** Messages as they arrive, in any of the user's chats. Disconnects on unsubscribe. */
  liveMessages(): Observable<Message> {
    return new Observable(subscriber => {
      const socket = io(environment.backendUrl || window.location.origin, {
        auth: { token: this.auth.getToken() }
      });
      socket.on('receive-message', (message: Message) => subscriber.next(message));
      return () => socket.disconnect();
    });
  }
}
