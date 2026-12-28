export interface ChatUser {
  _id: string;
  username: string;
  role: 'farmer' | 'buyer' | 'admin';
}

export interface Chat {
  _id: string;
  participants: ChatUser[];
  lastMessage?: { text: string; sender: string; timestamp: string };
  createdAt: string;
  updatedAt: string;
}
