import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Toasts } from '../ui/toasts';
import { Api } from './api';
import { Auth } from './auth';
import { Cart } from './cart';
import { Product } from './models';

type Item = Pick<Product, 'id' | 'name' | 'quantity'>;
interface Waiting { item: Item; quantity: number }

const KEY = 'waiting-for-sign-in';

/**
 * Putting things in the cart. Anyone can browse, so a visitor who picks something signs in
 * first; what they picked waits in this tab and goes into the cart when they come back.
 */
@Injectable({ providedIn: 'root' })
export class Buying {
  private api = inject(Api);
  private auth = inject(Auth);
  private cart = inject(Cart);
  private router = inject(Router);
  private toasts = inject(Toasts);

  /** The product being saved. */
  busy = signal('');

  add(item: Item, quantity: number): void {
    if (!this.allowed(`/market/${item.id}`, { item, quantity })) return;
    this.busy.set(item.id);
    this.cart.set(item.id, Math.min(quantity, item.quantity)).pipe(finalize(() => this.busy.set(''))).subscribe({
      next: () => this.toasts.show(`${item.name} is in your cart`),
      error: this.toasts.error,
    });
  }

  /** Adds one more than the cart already has. */
  addOne(item: Item): void {
    this.add(item, (this.inCart(item.id) ?? 0) + 1);
  }

  /** Opens a chat with the farmer about a product. */
  ask(product: Product): void {
    if (!this.allowed(`/market/${product.id}?ask=1`)) return;
    this.api.openChat(product.farmerId).subscribe({
      // Replaces the page's address, so Back doesn't open the chat again
      next: (chat) => this.router.navigate(['/buyer/messages'], { queryParams: { chat: chat.id, about: product.name }, replaceUrl: this.router.url.includes('ask=1') }),
      error: this.toasts.error,
    });
  }

  /** Finishes what a visitor started. Call once their cart has loaded. */
  resume(): void {
    const waiting = this.waiting();
    sessionStorage.removeItem(KEY);
    if (waiting) this.add(waiting.item, Math.max(waiting.quantity, this.inCart(waiting.item.id) ?? 0));
  }

  waiting(): Waiting | null {
    try {
      const waiting = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
      return waiting?.item?.id && waiting.quantity > 0 ? waiting : null;
    } catch {
      return null;
    }
  }

  inCart = (id: string) => this.cart.items().find((item) => item.productId === id)?.quantity;

  private allowed(next: string, waiting?: Waiting): boolean {
    const user = this.auth.user();
    if (user?.role === 'buyer') return true;
    if (user) {
      this.toasts.show('Only buyer accounts can do this. Sign out and use a buyer account.', true);
      return false;
    }
    if (waiting) sessionStorage.setItem(KEY, JSON.stringify(waiting));
    else sessionStorage.removeItem(KEY);
    this.router.navigate(['/sign-in'], { queryParams: { next } });
    return false;
  }
}
