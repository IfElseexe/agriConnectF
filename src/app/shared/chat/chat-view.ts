import { AfterViewChecked, Component, ElementRef, Input, OnDestroy, OnInit, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faPaperPlane, faUser } from '@fortawesome/free-solid-svg-icons';
import { Subscription } from 'rxjs';
import { AuthService } from '../../auth/auth';
import { Chat } from '../../models/chat.model';
import { Message } from '../../models/message.model';
import { ChatService } from './chat.service';

/** Chat list and conversation, shared by the farmer and buyer pages. */
@Component({
  selector: 'app-chat-view',
  standalone: true,
  imports: [CommonModule, FormsModule, FontAwesomeModule],
  templateUrl: './chat-view.html',
  styleUrls: ['./chat-view.scss']
})
export class ChatView implements OnInit, AfterViewChecked, OnDestroy {
  /** Chat to open first, for example after "Chat with farmer". */
  @Input() openChatId: string | null = null;
  @ViewChild('scroller') private scroller?: ElementRef<HTMLElement>;

  faUser = faUser;
  faPaperPlane = faPaperPlane;

  chats: Chat[] = [];
  selectedChat: Chat | null = null;
  messages: Message[] = [];
  newMessage = '';
  loadingChats = true;
  loadingMessages = false;
  sending = false;
  error = '';

  private chatService = inject(ChatService);
  private currentUserId = inject(AuthService).getUser()?.id ?? '';
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private live?: Subscription;
  private loading?: Subscription;
  private scrollPending = false;

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.loadChats(this.openChatId);
    this.live = this.chatService.liveMessages().subscribe(message => this.receive(message));
  }

  ngAfterViewChecked(): void {
    if (this.scrollPending && this.scroller) {
      this.scroller.nativeElement.scrollTop = this.scroller.nativeElement.scrollHeight;
      this.scrollPending = false;
    }
  }

  ngOnDestroy(): void {
    this.live?.unsubscribe();
    this.loading?.unsubscribe();
  }

  selectChat(chat: Chat): void {
    this.loading?.unsubscribe();
    this.selectedChat = chat;
    this.messages = [];
    this.error = '';
    this.loadingMessages = true;
    this.loading = this.chatService.getMessages(chat._id).subscribe({
      next: messages => {
        // Keep anything that arrived live while the history was loading
        const arrived = this.messages.filter(m => !messages.some(h => h._id === m._id));
        this.messages = [...messages, ...arrived];
        this.loadingMessages = false;
        this.scrollPending = true;
      },
      error: () => {
        this.loadingMessages = false;
        this.error = 'Could not load messages. Please try again.';
      }
    });
  }

  sendMessage(): void {
    const text = this.newMessage.trim();
    if (!text || !this.selectedChat || this.sending) return;

    this.sending = true;
    this.error = '';
    this.chatService.sendMessage(this.selectedChat._id, text).subscribe({
      next: message => {
        this.sending = false;
        this.newMessage = '';
        this.receive(message);
      },
      error: () => {
        this.sending = false;
        this.error = 'Message not sent. Please try again.';
      }
    });
  }

  partnerName(chat: Chat): string {
    return chat.participants.find(p => p._id !== this.currentUserId)?.username ?? 'Deleted user';
  }

  isMine(message: Message): boolean {
    return message.sender?._id === this.currentUserId;
  }

  private loadChats(openId: string | null): void {
    this.chatService.getChats().subscribe({
      next: chats => {
        this.chats = chats;
        this.loadingChats = false;
        const target = chats.find(chat => chat._id === openId);
        if (target) this.selectChat(target);
      },
      error: () => {
        this.loadingChats = false;
        this.error = 'Could not load your chats. Please try again.';
      }
    });
  }

  // Our own messages come back live as well as from the send request, so skip repeats
  private receive(message: Message): void {
    const chat = this.chats.find(c => c._id === message.chatRoom);
    if (!chat) {
      this.loadChats(null); // first message of a new chat
      return;
    }

    chat.lastMessage = { text: message.message, sender: message.sender._id, timestamp: message.createdAt };
    this.chats = [chat, ...this.chats.filter(c => c !== chat)];

    if (this.selectedChat?._id === chat._id && !this.messages.some(m => m._id === message._id)) {
      this.messages = [...this.messages, message];
      this.scrollPending = true;
    }
  }
}
