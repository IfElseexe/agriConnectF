import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Buying } from '../core/buying';
import { Product } from '../core/models';
import { slideshow } from '../core/slideshow';
import { Icon } from './icon';
import { NairaPipe, OnePipe, PhotoPipe } from './pipes';

/** The large pictures at the top of the shop: a welcome, then a few products to buy right there. */
@Component({
  selector: 'app-billboard',
  imports: [RouterLink, Icon, NairaPipe, OnePipe, PhotoPipe],
  template: `
    <article [class.on]="slides.current() === 0" [attr.inert]="slides.current() === 0 ? null : ''">
      <img src="photos/hero.webp" alt="A trader sorting fresh peppers and tomatoes at a Nigerian market" fetchpriority="high" />
      <div>
        <h1>Fresh from the farm, without the middlemen</h1>
        <p>Buy straight from farmers across Nigeria and pay when it arrives.</p>
        <div class="row"><a class="btn sun" routerLink="/market"><app-icon name="basket" />Shop everything</a></div>
      </div>
    </article>
    @for (p of products(); track p.id) {
      <article [class.on]="slides.current() === $index + 1" [attr.inert]="slides.current() === $index + 1 ? null : ''">
        <img [src]="p.imageId | photo" alt="" loading="lazy" />
        <div>
          <small>{{ p.category }}@if (p.location) { from {{ p.location }}}</small>
          <h2>{{ p.name }}</h2>
          <p><strong>{{ p.price | naira }}</strong> per {{ p.unit | one }}, sold by {{ p.farmerName }}</p>
          <div class="row">
            <button class="btn sun" [disabled]="buying.busy() === p.id" (click)="buying.addOne(p)"><app-icon name="cart-add" />Add to cart</button>
            <a class="btn clear" [routerLink]="['/market', p.id]">See details</a>
          </div>
        </div>
      </article>
    }
    @if (count() > 1) {
      <div class="controls">
        <button class="play" [attr.aria-label]="slides.playing() ? 'Pause slideshow' : 'Play slideshow'" (click)="slides.toggle()"><app-icon [name]="slides.playing() ? 'pause' : 'play'" /></button>
        @for (slide of dots(); track slide) {
          <button class="dot" [class.on]="$index === slides.current()" [attr.aria-label]="'Slide ' + ($index + 1)" [attr.aria-current]="$index === slides.current() || null" (click)="slides.show($index)"><i></i></button>
        }
      </div>
    }`,
  styles: `
    :host { position: relative; display: grid; overflow: hidden; height: clamp(340px, 56vh, 540px); background: #0b2414; color: #fff; }
    article {
      grid-area: 1 / 1; position: relative; display: grid; align-items: center; min-height: 0; opacity: 0; visibility: hidden; transition: opacity 0.7s, visibility 0.7s;
      &.on { opacity: 1; visibility: visible; }
    }
    img { position: absolute; inset: 0 0 0 auto; width: 66%; height: 100%; object-fit: cover; object-position: 50% 60%; mask-image: linear-gradient(90deg, transparent, #000 42%); }
    article > div { position: relative; display: grid; gap: 0.8rem; width: min(50%, 600px); padding: 1rem 0 3rem var(--gutter); }
    h1, h2 { font-size: clamp(1.9rem, 1.1rem + 2.9vw, 3.6rem); line-height: 1.04; text-wrap: balance; }
    p { color: #dcebd9; font-size: 1.1rem; strong { color: #fff; font: 700 1.5rem var(--display); } }
    small { color: var(--sun); font-weight: 700; font-size: 0.95rem; }
    .btn { min-height: 48px; }
    .controls { position: absolute; z-index: 2; left: calc(var(--gutter) - 0.6rem); bottom: 0.5rem; display: flex; }
    .controls button { display: grid; place-items: center; min-width: 30px; height: 44px; padding: 0 0.4rem; border: 0; background: none; color: inherit; }
    .controls button:focus-visible, .btn:focus-visible { outline-color: #fff; }
    .controls .play { width: 40px; }
    .dot i { width: 10px; height: 10px; border-radius: 99px; background: rgb(255 255 255 / 50%); transition: width 0.25s, background 0.25s; }
    .dot.on i { width: 28px; background: var(--sun); }
    @media (max-width: 760px) {
      :host { height: 390px; }
      article { align-items: end; }
      img { width: 100%; height: 72%; bottom: auto; mask-image: linear-gradient(#000 45%, transparent); }
      article > div { width: 100%; gap: 0.5rem; padding: 0 var(--gutter) 3.4rem; }
      p { font-size: 1rem; }
      .controls { bottom: 0.2rem; }
    }
  `,
})
export class Billboard {
  products = input.required<Product[]>();
  protected buying = inject(Buying);
  protected count = computed(() => this.products().length + 1);
  protected dots = computed(() => Array.from({ length: this.count() }, (_, i) => i));
  protected slides = slideshow(this.count, 6500);
}
