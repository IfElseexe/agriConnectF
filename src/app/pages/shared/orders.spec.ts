import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_URL } from '../../core/api';
import { Order, Role } from '../../core/models';
import { order, signInAs } from '../../testing';
import { Dialogs } from '../../ui/dialogs';
import { Orders } from './orders';

describe('Orders', () => {
  let page: ComponentFixture<Orders>;
  let server: HttpTestingController;
  afterEach(() => localStorage.clear());

  function show(role: Role, orders: Order[], status?: string): void {
    signInAs(role);
    TestBed.configureTestingModule({ imports: [Orders], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    server = TestBed.inject(HttpTestingController);
    page = TestBed.createComponent(Orders);
    if (status) page.componentRef.setInput('status', status);
    page.detectChanges();
    server.expectOne(`${API_URL}/orders`).flush(orders);
    page.detectChanges();
  }
  const buttons = () => [...page.nativeElement.querySelectorAll('article button')].map((b: HTMLElement) => b.textContent!.trim());
  const press = (label: string) =>
    [...page.nativeElement.querySelectorAll('article button')].find((b: HTMLElement) => b.textContent!.trim() === label).click();

  it('offers each side only its own next steps', () => {
    show('farmer', [order(), order({ id: 'o2', status: 'shipped' })]);
    expect(buttons()).toEqual(['Accept order', 'Decline order', 'Message buyer', 'Message buyer']);
  });

  it('lets a buyer confirm delivery or report a problem once it has shipped', () => {
    show('buyer', [order({ status: 'shipped' })]);
    expect(buttons()).toEqual(['I have received it', 'Message farmer', 'Report a problem']);
  });

  it('accepts an order and shows the new state', () => {
    show('farmer', [order()]);
    press('Accept order');
    const request = server.expectOne(`${API_URL}/orders/o1/status`);
    expect(request.request.body).toEqual({ status: 'accepted' });
    request.flush(order({ status: 'accepted' }));
    page.detectChanges();
    expect(buttons()).toContain('Mark as shipped');
  });

  it('asks before cancelling, and does nothing if the answer is no', async () => {
    show('buyer', [order()]);
    const dialogs = TestBed.inject(Dialogs);
    press('Cancel order');
    expect(dialogs.question()?.danger).toBeTrue();
    dialogs.answer(null);
    await page.whenStable();
    server.verify();
  });

  it('starts on the filter from the link', () => {
    show('admin', [order(), order({ id: 'o2', number: 1002, status: 'delivered' })], 'delivered');
    expect([...page.nativeElement.querySelectorAll('h2')].map((h: HTMLElement) => h.textContent)).toEqual(['Order #1002']);
  });
});
