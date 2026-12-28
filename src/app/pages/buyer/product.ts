import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, linkedSignal, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Buying } from '../../core/buying';
import { Loader } from '../../core/loader';
import { Product } from '../../core/models';
import { Badge } from '../../ui/badge';
import { Icon } from '../../ui/icon';
import { NairaPipe, OnePipe, PhotoPipe } from '../../ui/pipes';
import { ProductRow } from '../../ui/product-row';
import { Loading } from '../../ui/state';
import { Stepper } from '../../ui/stepper';

@Component({
  selector: 'app-product',
  imports: [DatePipe, RouterLink, Badge, Icon, NairaPipe, OnePipe, PhotoPipe, ProductRow, Loading, Stepper],
  template: `
    <div class="page">
      <a class="row" routerLink="/"><app-icon name="back" />Back to the shop</a>
      @if (product().data(); as p) {
        <article>
          <img [src]="p.imageId | photo" [alt]="p.name" />
          <div class="stack">
            <div><h1>{{ p.name }}</h1><p class="muted">{{ p.category }}@if (p.variety) { <span>, {{ p.variety }}</span> }</p></div>
            <p class="price">{{ p.price | naira }} <small>per {{ p.unit | one }}</small></p>
            @if (p.description) { <p class="text">{{ p.description }}</p> }

            @if (p.quantity) {
              <div class="buy">
                <app-stepper [(value)]="quantity" [max]="p.quantity" />
                <button class="btn" [disabled]="buying.busy() === p.id" (click)="buying.add(p, quantity())"><app-icon name="cart-add" />{{ inCart() ? 'Update cart' : 'Add to cart' }}, {{ p.price * quantity() | naira }}</button>
              </div>
              <p class="muted">{{ p.quantity }} {{ p.unit }} available@if (inCart(); as n) { <span>, {{ n }} in <a routerLink="/buyer/cart">your cart</a></span> }</p>
            } @else { <app-badge status="sold-out" /> }

            <dl class="card">
              <div><dt>Farmer</dt><dd>{{ p.farmerName }} <button class="link" (click)="buying.ask(p)">Ask a question</button></dd></div>
              @if (p.location) { <div><dt>Location</dt><dd>{{ p.location }}</dd></div> }
              @if (p.harvestStart || p.harvestEnd) { <div><dt>Harvest</dt><dd>{{ p.harvestStart | date: 'd MMM y' }}@if (p.harvestStart && p.harvestEnd) { to } {{ p.harvestEnd | date: 'd MMM y' }}</dd></div> }
              @if (p.storage) { <div><dt>Storage</dt><dd>{{ p.storage }}</dd></div> }
              @if (p.certifications.length) { <div><dt>Certified</dt><dd>{{ p.certifications.join(', ') }}</dd></div> }
            </dl>
          </div>
        </article>
        @if (others().length) { <app-product-row title="More like this" [products]="others()" [all]="{ category: p.category }" /> }
      } @else { <app-loading [error]="product().error()" (retry)="product().load()" /> }
    </div>`,
  styles: `
    app-product-row { --gutter: 0px; }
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
export class ProductPage {
  private api = inject(Api);
  private auth = inject(Auth);
  protected buying = inject(Buying);

  id = input.required<string>();
  /** Set when a visitor pressed "Ask a question" and then signed in. */
  ask = input<string>();

  protected product = computed(() => {
    const id = this.id();
    return untracked(() => new Loader(() => this.api.product(id)));
  });
  protected inCart = computed(() => this.buying.inCart(this.id()));
  protected quantity = linkedSignal({ source: () => ({ id: this.id(), inCart: this.inCart() }), computation: ({ inCart }) => inCart ?? 1 });

  private similar = signal<Product[]>([]);
  protected others = computed(() => this.similar().filter((p) => p.id !== this.id() && p.quantity > 0));

  constructor() {
    let asked = false;
    effect(() => {
      const product = this.product().data();
      if (!product) return;
      untracked(() => {
        // Extra, so the page is fine without it
        this.api.market({ category: product.category }).subscribe({ next: (list) => this.similar.set(list), error: () => {} });
        if (this.ask() && !asked && this.auth.user()?.role === 'buyer') this.buying.ask(product);
        asked = true;
      });
    });
  }
}
