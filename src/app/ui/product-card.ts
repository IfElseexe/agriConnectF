import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../core/models';
import { Badge } from './badge';
import { Icon } from './icon';
import { NairaPipe, OnePipe, PhotoPipe } from './pipes';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, Badge, Icon, NairaPipe, OnePipe, PhotoPipe],
  template: `
    @let p = product();
    <a class="card product" [routerLink]="link()">
      <div class="photo">
        <img [src]="p.imageId | photo" alt="" loading="lazy" />
        @if (p.quantity) { <span class="tag">{{ p.category }}</span> } @else { <app-badge status="sold-out" /> }
      </div>
      <div class="info">
        <h3>{{ p.name }}</h3>
        <span class="price">{{ p.price | naira }} <small>per {{ p.unit | one }}</small></span>
        <small class="muted seller"><i aria-hidden="true">{{ p.farmerName?.charAt(0) }}</i><span>{{ p.farmerName }}</span>@if (p.location) { <span class="place"><app-icon name="pin" /> {{ p.location }}</span> }</small>
      </div>
    </a>`,
  styles: `
    :host, a { display: flex; flex-direction: column; }
    a { flex: 1; }
    .seller { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem 0.45rem; margin-top: 0.5rem; padding-top: 0.7rem; border-top: 1px solid var(--line); }
    .seller i { display: grid; place-items: center; flex: none; width: 26px; height: 26px; border-radius: 50%; background: var(--leaf-soft); color: var(--leaf-strong); font-style: normal; font-weight: 700; }
    .seller span { flex: 1; min-width: 0; line-height: 1.25; }
    .seller .place { flex: none; }
    @media (max-width: 560px) { .seller .place { flex: 1 0 100%; } }
    .place app-icon { color: var(--tomato); }
  `,
})
export class ProductCard {
  product = input.required<Product>();
  link = input.required<string[]>();
}
