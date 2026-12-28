import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ChatView } from '../../shared/chat/chat-view';

@Component({
  selector: 'app-buyer-messages',
  standalone: true,
  imports: [ChatView],
  template: '<app-chat-view [openChatId]="chatId"></app-chat-view>'
})
export class Messages {
  // Set by "Chat with ..." on a product: /buyer/messages?chat=<id>
  chatId = inject(ActivatedRoute).snapshot.queryParamMap.get('chat');
}
