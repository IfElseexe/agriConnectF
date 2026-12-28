import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../core/models';
import { Badge } from './badge';
import { Icon } from './icon';
import { NairaPipe, PhotoPipe } from './pipes';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, Badge, Icon, NairaPipe, PhotoPipe],
  template: `
    @let p = product();
    <a class="card product" [routerLink]="link()">
      <div class="photo"><img [src]="p.imageId | photo" alt="" loading="lazy" />@if (!p.quantity) { <app-badge status="sold-out" /> }</div>
      <div class="info">
        <h3>{{ p.name }}</h3>
        <span class="price">{{ p.price | naira }} <small>per {{ p.unit }}</small></span>
        <small class="muted">{{ p.farmerName }}@if (p.location) { <span>, <app-icon name="pin" /> {{ p.location }}</span> }</small>
      </div>
    </a>`,
  styles: ':host, a { display: flex; flex-direction: column; } a { flex: 1; }',
})
export class ProductCard {
  product = input.required<Product>();
  link = input.required<string[]>();
}
