import { Component, ElementRef, afterRenderEffect, input, signal, viewChild } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { Product } from '../core/models';
import { Icon } from './icon';
import { ProductCard } from './product-card';

/** A titled row of products that slides sideways: swipe it, or use the arrows. */
@Component({
  selector: 'app-product-row',
  imports: [RouterLink, Icon, ProductCard],
  template: `
    <div class="head">
      <h2>{{ title() }}</h2>
      @if (all(); as query) { <a routerLink="/market" [queryParams]="query" [attr.aria-label]="'See all: ' + title()">See all <app-icon name="forward" /></a> }
    </div>
    <div class="slider">
      <button class="arrow left" [hidden]="atStart()" [attr.aria-label]="'Back in ' + title()" (click)="slide(-1)"><app-icon name="back" /></button>
      <ul #track (scroll)="measure()">
        @for (product of products(); track product.id) { <li><app-product-card [product]="product" /></li> }
      </ul>
      <button class="arrow right" [hidden]="atEnd()" [attr.aria-label]="'More in ' + title()" (click)="slide(1)"><app-icon name="forward" /></button>
    </div>`,
  styles: `
    :host { display: block; min-width: 0; }
    .head { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; padding-inline: var(--gutter, 0); }
    h2 { font-size: clamp(1.25rem, 1.1rem + 0.6vw, 1.6rem); }
    .head a { flex: none; font-weight: 650; text-decoration: none; }
    .head a app-icon { font-size: 0.8em; }
    .slider { position: relative; }
    ul {
      display: flex; gap: 0.9rem; overflow-x: auto; padding: 0.9rem var(--gutter, 0) 1.1rem; scroll-padding-inline: var(--gutter, 0);
      scroll-snap-type: x mandatory; scrollbar-width: none;
    }
    li { display: grid; flex: 0 0 clamp(168px, 44vw, 232px); scroll-snap-align: start; transition: scale 0.25s; }
    @media (hover: hover) { li:hover { scale: 1.04; z-index: 1; } }
    .arrow {
      position: absolute; z-index: 2; top: calc(50% - 26px); width: 52px; height: 52px; border: 1px solid var(--line); border-radius: 50%;
      background: var(--surface); box-shadow: 0 4px 18px rgb(0 0 0 / 22%); font-size: 1.1rem;
      &[hidden] { display: none; }
      &:hover { background: var(--leaf); color: var(--on-leaf); }
    }
    .left { left: max(4px, calc(var(--gutter, 1rem) / 2 - 14px)); }
    .right { right: max(4px, calc(var(--gutter, 1rem) / 2 - 14px)); }
    @media (hover: none) { .arrow { display: none; } }
  `,
  host: { '(window:resize)': 'measure()' },
})
export class ProductRow {
  title = input.required<string>();
  products = input.required<Product[]>();
  /** The market filter behind "See all". Leave out to hide the link. */
  all = input<Params>();

  private track = viewChild.required<ElementRef<HTMLElement>>('track');
  protected atStart = signal(true);
  protected atEnd = signal(true);

  constructor() {
    afterRenderEffect(() => {
      this.products();
      this.measure();
    });
  }

  protected measure(): void {
    const track = this.track().nativeElement;
    this.atStart.set(track.scrollLeft < 8);
    this.atEnd.set(track.scrollLeft + track.clientWidth > track.scrollWidth - 8);
  }

  /** Moves by almost a full view, so the last card seen stays as a landmark. */
  protected slide(direction: 1 | -1): void {
    const track = this.track().nativeElement;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: direction * track.clientWidth * 0.85, behavior: calm ? 'instant' : 'smooth' });
  }
}
