import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Api } from './api';
import { Chat } from './models';

/** The user's chats, shared by the messages page and the unread badge. */
@Injectable({ providedIn: 'root' })
export class Inbox {
  private api = inject(Api);
  chats = signal<Chat[]>([]);
  unread = computed(() => this.chats().reduce((sum, chat) => sum + chat.unread, 0));

  load = (): Observable<Chat[]> => this.api.chats().pipe(tap((chats) => this.chats.set(chats)));
}
