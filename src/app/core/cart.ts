import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Api, Delivery } from './api';
import { CartItem } from './models';

/** The buyer's cart. It lives on the server, so it follows them between devices. */
@Injectable({ providedIn: 'root' })
export class Cart {
  private api = inject(Api);
  items = signal<CartItem[]>([]);

  total = computed(() => this.items().reduce((sum, item) => sum + lineTotal(item), 0));
  /** Lines that ask for more than is left; these block checkout. */
  problems = computed(() => this.items().filter((item) => item.quantity > item.available));
  byFarmer = computed(() => {
    const groups = new Map<string, { farmer: string; items: CartItem[]; total: number }>();
    for (const item of this.items()) {
      const group = groups.get(item.farmerId) ?? { farmer: item.farmerName, items: [], total: 0 };
      group.items.push(item);
      group.total += lineTotal(item);
      groups.set(item.farmerId, group);
    }
    return [...groups.values()];
  });

  load = () => this.keep(this.api.cart());
  set = (productId: string, quantity: number) => this.keep(this.api.setCartItem(productId, quantity));
  remove = (productId: string) => this.keep(this.api.removeCartItem(productId));
  checkout = (delivery: Delivery) => this.api.checkout(delivery).pipe(tap(() => this.items.set([])));

  private keep = (request: Observable<CartItem[]>) => request.pipe(tap((items) => this.items.set(items)));
}

export const lineTotal = (item: CartItem) => Math.round(item.price * item.quantity * 100) / 100;
