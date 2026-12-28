import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';
import { Chat, ChatUser } from '../../models/chat.model';
import { Message } from '../../models/message.model';
import { testProviders } from '../../testing/test-providers';
import { ChatService } from './chat.service';
import { ChatView } from './chat-view';

describe('ChatView', () => {
  const me: ChatUser = { _id: 'me', username: 'Ada', role: 'buyer' };
  const farmer: ChatUser = { _id: 'f1', username: 'Bola', role: 'farmer' };
  const message = (id: string, sender: ChatUser, text: string): Message =>
    ({ _id: id, chatRoom: 'c1', sender, message: text, createdAt: '2026-01-01T10:00:00Z' });

  let fixture: ComponentFixture<ChatView>;
  let live: Subject<Message>;
  let sendMessage: jasmine.Spy;
  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';
  const bubbles = () => (fixture.nativeElement as HTMLElement).querySelectorAll('.message');

  beforeEach(() => {
    localStorage.setItem('user', JSON.stringify({ id: 'me', username: 'Ada', role: 'buyer' }));
    live = new Subject();
    sendMessage = jasmine.createSpy().and.callFake((_: string, t: string) => of(message('m2', me, t)));
    const chat: Chat = { _id: 'c1', participants: [me, farmer], createdAt: '', updatedAt: '' };

    TestBed.configureTestingModule({
      imports: [ChatView],
      providers: [
        ...testProviders,
        {
          provide: ChatService,
          useValue: {
            getChats: () => of([chat]),
            getMessages: () => of([message('m1', farmer, 'Hello')]),
            liveMessages: () => live,
            sendMessage
          }
        }
      ]
    });
    fixture = TestBed.createComponent(ChatView);
    fixture.componentRef.setInput('openChatId', 'c1');
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('opens the requested chat with its history', () => {
    expect(text()).toContain('Bola');
    expect(bubbles().length).toBe(1);
    expect(bubbles()[0].classList).not.toContain('me');
  });

  it('shows a sent message once, even though it also arrives live', () => {
    fixture.componentInstance.newMessage = ' Hi ';
    fixture.componentInstance.sendMessage();
    live.next(message('m2', me, 'Hi'));
    fixture.detectChanges();

    expect(sendMessage).toHaveBeenCalledOnceWith('c1', 'Hi');
    expect(bubbles().length).toBe(2);
    expect(bubbles()[1].classList).toContain('me');
  });

  it('shows messages from the other person as they arrive', () => {
    live.next(message('m3', farmer, 'Still there?'));
    fixture.detectChanges();
    expect(bubbles()[1].textContent).toContain('Still there?');
  });
});
