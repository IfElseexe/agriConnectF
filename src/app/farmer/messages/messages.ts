import { Component } from '@angular/core';
import { ChatView } from '../../shared/chat/chat-view';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [ChatView],
  template: '<app-chat-view></app-chat-view>'
})
export class Messages {}
