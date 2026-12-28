import { ChatUser } from './chat.model';

export interface Message {
  _id: string;
  chatRoom: string;
  sender: ChatUser;
  message: string;
  createdAt: string;
}
