import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Buying } from '../core/buying';
import { Product } from '../core/models';
import { Badge } from './badge';
import { Icon } from './icon';
import { NairaPipe, OnePipe, PhotoPipe } from './pipes';

/** A product in the shop, with a button that puts one in the cart. */
@Component({
  selector: 'app-product-card',
  imports: [RouterLink, Badge, Icon, NairaPipe, OnePipe, PhotoPipe],
  template: `
    @let p = product();
    <div class="card product">
      <a [routerLink]="['/market', p.id]">
        <div class="photo">
          <img [src]="p.imageId | photo" alt="" loading="lazy" />
          @if (p.quantity) { <span class="tag">{{ p.category }}</span> } @else { <app-badge status="sold-out" /> }
        </div>
        <div class="info">
          <h3>{{ p.name }}</h3>
          <span class="price">{{ p.price | naira }} <small>per {{ p.unit | one }}</small></span>
          <small class="muted">{{ p.farmerName }}</small>
          @if (p.location) { <small class="muted"><app-icon name="pin" /> {{ p.location }}</small> }
        </div>
      </a>
      @if (p.quantity) {
        <button class="add" [class.on]="count()" [disabled]="buying.busy() === p.id" [attr.aria-label]="'Add ' + p.name + ' to cart' + (count() ? ', ' + count() + ' in it now' : '')" (click)="buying.addOne(p)">
          @if (count()) { {{ count() }} } @else { <app-icon name="cart-add" /> }
        </button>
      }
    </div>`,
  styles: `
    :host { display: grid; min-width: 0; }
    .product { position: relative; }
    a { display: flex; flex: 1; flex-direction: column; color: inherit; text-decoration: none; border-radius: inherit; }
    a:focus-visible { outline-offset: -3px; }
    .info { padding-right: 3.6rem; }
    .info small:not(.price small) { line-height: 1.35; overflow-wrap: anywhere; }
    .info app-icon { color: var(--tomato); }
    .add {
      position: absolute; right: 0.75rem; bottom: 0.75rem; display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%;
      background: var(--leaf); color: var(--on-leaf); font-weight: 700; transition: scale 0.15s, background 0.15s;
      &:hover { background: var(--leaf-strong); scale: 1.08; }
      &.on { background: var(--sun); color: #2b1d00; }
      &:disabled { opacity: 0.5; }
    }
  `,
})
export class ProductCard {
  product = input.required<Product>();
  protected buying = inject(Buying);
  protected count = computed(() => this.buying.inCart(this.product().id));
}
