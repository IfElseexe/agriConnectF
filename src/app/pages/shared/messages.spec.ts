import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { API_URL } from '../../core/api';
import { signInAs } from '../../testing';
import { Messages } from './messages';

const chat = (id: string) => ({ id, partnerId: 'f1', partnerName: 'Green Valley', partnerRole: 'farmer', lastMessage: null, lastMine: null, lastRead: null, unread: 0, updatedAt: '2026-01-02T10:00:00Z' });
const message = (id: string, body: string, minute = 0, chatId = 'c1') => ({ id, chatId, body, senderId: 'buyer-1', createdAt: `2026-01-02T10:0${minute}:00Z` });

describe('Messages', () => {
  let page: ComponentFixture<Messages>;
  let server: HttpTestingController;
  const tick = () => new Promise((resolve) => setTimeout(resolve)); // polling starts on a timer
  const lists = () => server.match(`${API_URL}/chats`).filter((r) => !r.cancelled).forEach((r) => r.flush([chat('c1'), chat('c2')]));

  beforeEach(async () => {
    signInAs('buyer');
    TestBed.configureTestingModule({ imports: [Messages, FormsModule], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    server = TestBed.inject(HttpTestingController);
    page = TestBed.createComponent(Messages);
    page.componentRef.setInput('chat', 'c1');
    page.detectChanges();
    lists();
    await tick();
    server.expectOne(`${API_URL}/chats/c1/updates`).flush({ messages: [message('m1', 'Hello')], readTo: null });
    lists();
    page.detectChanges();
    await tick();
  });
  afterEach(() => {
    page.destroy(); // stops the polling
    localStorage.clear();
  });
  const bubbles = () => [...page.nativeElement.querySelectorAll('.log p')].map((p: HTMLElement) => p.firstChild!.textContent);

  async function write(text: string): Promise<void> {
    const box: HTMLTextAreaElement = page.nativeElement.querySelector('textarea');
    box.value = text;
    box.dispatchEvent(new Event('input'));
    page.detectChanges();
    box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  }

  const post = () => server.expectOne((r) => r.method === 'POST');

  it('shows a message at once, before the server has it', async () => {
    await write('  Is it ripe? ');
    page.detectChanges();
    await tick(); // the box updates a moment later
    expect(bubbles()).toEqual(['Hello', 'Is it ripe?']);
    expect(page.nativeElement.querySelector('textarea').value).toBe('');

    const sending = post();
    expect(sending.request.body.body).toBe('Is it ripe?');
    sending.flush(message(sending.request.body.id, 'Is it ripe?', 1));
    page.detectChanges();
    expect(bubbles()).toEqual(['Hello', 'Is it ripe?']);
  });

  it('sends one at a time, in the order written', async () => {
    await write('One');
    await write('Two');
    const first = post();
    expect(first.request.body.body).toBe('One');
    first.flush(message(first.request.body.id, 'One', 1));
    expect(post().request.body.body).toBe('Two');
  });

  it('keeps a message that failed and sends it again under the same id', async () => {
    await write('Is it ripe?');
    const failing = post();
    failing.flush({ message: 'No' }, { status: 500, statusText: 'No' });
    page.detectChanges();
    expect(bubbles()).toEqual(['Hello', 'Is it ripe?']);

    page.nativeElement.querySelector('.again').click();
    expect(post().request.body.id).toBe(failing.request.body.id);
  });

  it("doesn't put a reply into a chat opened meanwhile", async () => {
    await write('For the first chat');
    const sending = post();
    page.componentRef.setInput('chat', 'c2');
    page.detectChanges();
    await tick();
    server.expectOne(`${API_URL}/chats/c2/updates`).flush({ messages: [], readTo: null });
    sending.flush(message(sending.request.body.id, 'For the first chat', 1));
    page.detectChanges();
    expect(bubbles()).toEqual([]);
  });
});
