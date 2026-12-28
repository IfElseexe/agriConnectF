import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { API_URL } from '../../core/api';
import { signInAs } from '../../testing';
import { Messages } from './messages';

const chat = (id: string) => ({ id, partnerId: 'f1', partnerName: 'Green Valley', partnerRole: 'farmer', lastMessage: null, unread: 0 });
const message = (id: string, body: string) => ({ id, body, senderId: 'buyer-1', createdAt: '2026-01-02T10:00:00Z' });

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
    server.expectOne(`${API_URL}/chats/c1/messages`).flush([message('m1', 'Hello')]);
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

  it('sends with Enter and shows the message', async () => {
    await write('  Is it ripe? ');
    const request = server.expectOne((r) => r.method === 'POST');
    expect(request.request.body).toEqual({ body: 'Is it ripe?' });
    request.flush(message('m2', 'Is it ripe?'));
    page.detectChanges();
    expect(bubbles()).toEqual(['Hello', 'Is it ripe?']);
  });

  it('keeps the text when sending fails', async () => {
    await write('Is it ripe?');
    server.expectOne((r) => r.method === 'POST').flush({ message: 'No' }, { status: 500, statusText: 'No' });
    page.detectChanges();
    expect(page.nativeElement.querySelector('textarea').value).toBe('Is it ripe?');
    expect(bubbles()).toEqual(['Hello']);
  });

  it("doesn't put a reply into a chat opened meanwhile", async () => {
    await write('For the first chat');
    const sending = server.expectOne((r) => r.method === 'POST');
    page.componentRef.setInput('chat', 'c2');
    page.detectChanges();
    await tick();
    server.expectOne(`${API_URL}/chats/c2/messages`).flush([]);
    sending.flush(message('m2', 'For the first chat'));
    page.detectChanges();
    expect(bubbles()).toEqual(['Say hello to Green Valley.']);
  });
});
