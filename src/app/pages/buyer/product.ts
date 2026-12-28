import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Cart } from '../../core/cart';
import { Loader } from '../../core/loader';
import { Product } from '../../core/models';
import { Badge } from '../../ui/badge';
import { Icon } from '../../ui/icon';
import { NairaPipe, OnePipe, PhotoPipe } from '../../ui/pipes';
import { Loading } from '../../ui/state';
import { Stepper } from '../../ui/stepper';
import { Toasts } from '../../ui/toasts';

@Component({
  selector: 'app-product',
  imports: [DatePipe, RouterLink, Badge, Icon, NairaPipe, OnePipe, PhotoPipe, Loading, Stepper],
  template: `
    <div class="page">
      <a class="row" routerLink="/buyer/market"><app-icon name="back" />Back to the market</a>
      @if (product?.data(); as p) {
        <article>
          <img [src]="p.imageId | photo" [alt]="p.name" />
          <div class="stack">
            <div><h1>{{ p.name }}</h1><p class="muted">{{ p.category }}@if (p.variety) { <span>, {{ p.variety }}</span> }</p></div>
            <p class="price">{{ p.price | naira }} <small>per {{ p.unit | one }}</small></p>
            @if (p.description) { <p class="text">{{ p.description }}</p> }

            @if (p.quantity) {
              <div class="buy">
                <app-stepper [(value)]="quantity" [max]="p.quantity" />
                <button class="btn" [disabled]="busy()" (click)="add(p)"><app-icon name="cart-add" />{{ inCart() ? 'Update cart' : 'Add to cart' }}, {{ p.price * quantity() | naira }}</button>
              </div>
              <p class="muted">{{ p.quantity }} {{ p.unit }} available@if (inCart(); as line) { <span>, {{ line.quantity }} in your cart</span> }</p>
            } @else { <app-badge status="sold-out" /> }

            <dl class="card">
              <div><dt>Farmer</dt><dd>{{ p.farmerName }} <button class="link" (click)="chat(p)">Ask a question</button></dd></div>
              @if (p.location) { <div><dt>Location</dt><dd>{{ p.location }}</dd></div> }
              @if (p.harvestStart || p.harvestEnd) { <div><dt>Harvest</dt><dd>{{ p.harvestStart | date: 'd MMM y' }}@if (p.harvestStart && p.harvestEnd) { to } {{ p.harvestEnd | date: 'd MMM y' }}</dd></div> }
              @if (p.storage) { <div><dt>Storage</dt><dd>{{ p.storage }}</dd></div> }
              @if (p.certifications.length) { <div><dt>Certified</dt><dd>{{ p.certifications.join(', ') }}</dd></div> }
            </dl>
          </div>
        </article>
      } @else { <app-loading [error]="product?.error() ?? ''" (retry)="product?.load()" /> }
    </div>`,
  styles: `
    article { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 2rem; align-items: start; }
    img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 16px; background: var(--sunk); }
    .price { font: 700 1.8rem var(--display); }
    .price small { font: 500 1rem var(--body); color: var(--muted); }
    .text { white-space: pre-line; overflow-wrap: anywhere; }
    .buy { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .buy .btn { flex: 1; }
    dl { display: grid; gap: 0.7rem; }
    dl div { display: grid; grid-template-columns: 90px minmax(0, 1fr); }
    dt { color: var(--muted); }
  `,
})
export class ProductPage implements OnInit {
  private api = inject(Api);
  private cart = inject(Cart);
  private router = inject(Router);
  private toasts = inject(Toasts);

  id = input.required<string>();
  protected product?: Loader<Product>;
  protected quantity = signal(1);
  protected busy = signal(false);
  protected inCart = computed(() => this.cart.items().find((item) => item.productId === this.id()));

  ngOnInit(): void {
    this.product = new Loader(() => this.api.product(this.id()));
    this.quantity.set(this.inCart()?.quantity ?? 1);
  }

  protected add(product: Product): void {
    this.busy.set(true);
    this.cart.set(product.id, Math.min(this.quantity(), product.quantity)).subscribe({
      next: () => {
        this.busy.set(false);
        this.toasts.show(`${product.name} is in your cart`);
      },
      error: (err) => {
        this.busy.set(false);
        this.toasts.error(err);
      },
    });
  }

  protected chat(product: Product): void {
    this.api.openChat(product.farmerId).subscribe({
      next: (chat) => this.router.navigate(['/buyer/messages'], { queryParams: { chat: chat.id } }),
      error: this.toasts.error,
    });
  }
}
