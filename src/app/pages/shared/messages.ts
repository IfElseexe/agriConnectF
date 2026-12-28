import { DatePipe, TitleCasePipe } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, input, linkedSignal, signal, untracked, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Inbox } from '../../core/inbox';
import { Loader } from '../../core/loader';
import { Message } from '../../core/models';
import { poll } from '../../core/poll';
import { Icon } from '../../ui/icon';
import { Empty, Loading } from '../../ui/state';
import { Toasts } from '../../ui/toasts';

@Component({
  selector: 'app-messages',
  imports: [DatePipe, TitleCasePipe, FormsModule, Icon, Empty, Loading],
  templateUrl: './messages.html',
  styleUrl: './messages.scss',
  host: { '[class.reading]': '!!chatId()' },
})
export class Messages {
  private api = inject(Api);
  private toasts = inject(Toasts);
  private router = inject(Router);
  protected auth = inject(Auth);
  protected inbox = inject(Inbox);

  /** The open chat, kept in the address so links and the back button work. */
  chat = input<string>();
  protected chatId = linkedSignal(() => this.chat() ?? '');
  protected loaded = new Loader(this.inbox.load);
  protected current = computed(() => this.inbox.chats().find((c) => c.id === this.chatId()));
  protected messages = signal<Message[] | null>(null);
  protected draft = signal('');
  protected sending = signal(false);
  private scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  constructor() {
    effect((onCleanup) => {
      const id = this.chatId();
      untracked(() => {
        this.messages.set(null);
        this.draft.set('');
      });
      if (!id) return;

      let updating: Subscription | undefined;
      const watching = poll(4000, () => this.api.messages(id)).subscribe((messages) => {
        const before = untracked(this.messages);
        // A poll that started before a message was sent must not hide that message
        if (before && messages.length < before.length) return;
        this.messages.set(messages);
        // Reading marks messages as read, so refresh the list and badge when something is new
        if (messages.length !== before?.length) updating = this.inbox.load().subscribe({ error: () => {} });
      });
      onCleanup(() => {
        watching.unsubscribe();
        updating?.unsubscribe();
      });
    });

    // Keep the newest message in view
    const count = computed(() => this.messages()?.length ?? 0);
    effect(() => {
      const box = this.scroller()?.nativeElement;
      if (count() && box) setTimeout(() => (box.scrollTop = box.scrollHeight));
    });
  }

  protected open(chat: string | null): void {
    this.router.navigate([], { queryParams: { chat } });
  }

  protected send(): void {
    const body = this.draft().trim();
    const id = this.chatId();
    if (!body || this.sending()) return;
    this.sending.set(true);
    this.api.sendMessage(id, body).subscribe({
      next: (message) => {
        this.sending.set(false);
        if (id !== this.chatId()) return; // moved to another chat meanwhile
        this.draft.set('');
        this.messages.update((list) => (list?.some((m) => m.id === message.id) ? list : [...(list ?? []), message]));
        this.inbox.load().subscribe({ error: () => {} });
      },
      error: (err) => {
        this.sending.set(false);
        this.toasts.error(err);
      },
    });
  }

  protected onEnter(event: Event): void {
    if ((event as KeyboardEvent).shiftKey) return; // new line
    event.preventDefault();
    this.send();
  }
}
