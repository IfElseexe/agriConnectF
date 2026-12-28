import { DatePipe, TitleCasePipe } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, input, linkedSignal, signal, untracked, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, catchError, concatMap, of, switchMap, timer } from 'rxjs';
import { Api, errorMessage } from '../../core/api';
import { Auth } from '../../core/auth';
import { Inbox } from '../../core/inbox';
import { Loader } from '../../core/loader';
import { Message } from '../../core/models';
import { poll } from '../../core/poll';
import { Icon } from '../../ui/icon';
import { Empty, Loading } from '../../ui/state';
import { Toasts } from '../../ui/toasts';

/** A message as shown here. Mine appear at once, before the server has them. */
type Bubble = Message & { state?: 'sending' | 'failed' };
interface Conversation { bubbles: Bubble[]; readTo: string | null }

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
  /** The product a buyer is asking about, to start the message for them. */
  about = input<string>();
  protected chatId = linkedSignal(() => this.chat() ?? '');
  protected loaded = new Loader(this.inbox.load);
  protected current = computed(() => this.inbox.chats().find((c) => c.id === this.chatId()));
  protected find = signal('');
  protected listed = computed(() => {
    const word = this.find().trim().toLowerCase();
    return this.inbox.chats().filter((c) => c.partnerName.toLowerCase().includes(word));
  });

  /** Conversations opened so far, so going back to one is instant. */
  private conversations = signal<Record<string, Conversation>>({});
  protected conversation = computed(() => this.conversations()[this.chatId()]);
  protected draft = signal('');
  protected today = new Date().toDateString();

  private outbox = new Subject<Bubble>();
  private lastActive = Date.now();

  private scroller = viewChild<ElementRef<HTMLElement>>('scroller');
  /** Reading older messages, so new ones must not pull the page down. */
  protected away = signal(false);

  constructor() {
    effect((onCleanup) => {
      const id = this.chatId();
      const about = untracked(this.about);
      this.draft.set(about ? `Hello, I'm asking about your ${about}. ` : '');
      this.away.set(false);
      this.lastActive = Date.now();
      if (!id) return;

      let last: string | undefined; // the newest message a round has brought
      const watching = poll(this.pace, () => this.api.chatUpdates(id, last)).subscribe(({ messages, readTo }) => {
        const first = !last;
        last = messages.at(-1)?.id ?? last;
        this.merge(id, messages, readTo);
        if (!messages.length) return;
        this.lastActive = Date.now();
        // Reading marks messages as read, so refresh the list and the badge
        if (first || messages.some((m) => !this.mine(m))) this.inbox.load().subscribe({ error: () => {} });
      });
      onCleanup(() => watching.unsubscribe());
    });

    timer(4000).pipe(switchMap(() => poll(4000, this.inbox.load)), takeUntilDestroyed()).subscribe();

    // One at a time, so messages arrive in the order they were written. Not tied to this page:
    // leaving it right after pressing Send must not lose the message.
    this.outbox
      .pipe(concatMap((bubble) => this.api.sendMessage(bubble.chatId, bubble.id, bubble.body).pipe(
        catchError((err) => {
          this.toasts.show(`Message not sent. ${errorMessage(err)}`, true);
          return of({ ...bubble, state: 'failed' as const });
        })
      )))
      .subscribe((bubble) => {
        this.merge(bubble.chatId, [bubble]);
        this.inbox.load().subscribe({ error: () => {} });
      });

    // Keep the newest message in view, unless older ones are being read
    effect(() => {
      const box = this.scroller()?.nativeElement;
      const newest = this.conversation()?.bubbles.at(-1);
      if (box && newest && !untracked(this.away)) setTimeout(() => (box.scrollTop = box.scrollHeight));
    });
  }

  protected open(chat: string | null): void {
    this.router.navigate([], { queryParams: { chat } });
  }

  protected send(): void {
    const body = this.draft().trim();
    if (!body) return;
    this.draft.set('');
    this.away.set(false);
    this.post({ id: crypto.randomUUID(), chatId: this.chatId(), senderId: this.auth.user()!.id, body, createdAt: new Date().toISOString() });
  }

  protected post(message: Bubble): void {
    const bubble: Bubble = { ...message, state: 'sending' };
    this.lastActive = Date.now();
    this.merge(bubble.chatId, [bubble]);
    this.outbox.next(bubble);
  }

  protected onEnter(event: Event): void {
    // Shift+Enter, and Enter on a touch keyboard, start a new line
    if ((event as KeyboardEvent).shiftKey || matchMedia('(pointer: coarse)').matches) return;
    event.preventDefault();
    this.send();
  }

  protected onScroll(box: HTMLElement): void {
    this.away.set(box.scrollHeight - box.scrollTop - box.clientHeight > 120);
  }

  protected toNewest(box: HTMLElement): void {
    box.scrollTop = box.scrollHeight;
  }

  protected mine = (message: Message) => message.senderId === this.auth.user()?.id;
  protected day = (date: string) => new Date(date).toDateString();

  /** Every second while people are talking, slower once the chat goes quiet. */
  private pace = (): number => {
    const quiet = Date.now() - this.lastActive;
    return quiet < 120_000 ? 1000 : quiet < 600_000 ? 3000 : 6000;
  };

  /** Adds or replaces messages by id. Those the server doesn't have yet stay last. */
  private merge(chatId: string, incoming: Bubble[], readTo?: string | null): void {
    this.conversations.update((all) => {
      const old = all[chatId] ?? { bubbles: [], readTo: null };
      const next: Conversation = { bubbles: old.bubbles, readTo: readTo ?? old.readTo };
      if (incoming.length) {
        const byId = new Map(old.bubbles.map((b) => [b.id, b]));
        for (const bubble of incoming) {
          // A late "failed" must not hide that the message did arrive
          const known = byId.get(bubble.id);
          if (bubble.state !== 'failed' || !known || known.state) byId.set(bubble.id, bubble);
        }
        next.bubbles = [...byId.values()].sort((a, b) => +!!a.state - +!!b.state || a.createdAt.localeCompare(b.createdAt));
      } else if (all[chatId] && next.readTo === old.readTo) return all; // nothing new
      return { ...all, [chatId]: next };
    });
  }
}
