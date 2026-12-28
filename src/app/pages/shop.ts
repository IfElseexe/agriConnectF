import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { Auth } from '../core/auth';
import { Product } from '../core/models';
import { OnSale, SHELVES } from '../core/shelves';
import { Announcements } from '../ui/announcements';
import { Billboard } from '../ui/billboard';
import { CategoryTiles } from '../ui/category-tiles';
import { Icon } from '../ui/icon';
import { ProductRow } from '../ui/product-row';
import { Empty, Loading } from '../ui/state';

const ROW_LENGTH = 16;

/** The front page: the shop itself, in rows that slide sideways. Open to everyone. */
@Component({
  selector: 'app-shop',
  imports: [RouterLink, Announcements, Billboard, CategoryTiles, Icon, ProductRow, Empty, Loading],
  template: `
    <app-billboard [products]="featured()" />
    @if (auth.user()) { <app-announcements class="pad" /> }
    <div class="pad"><app-category-tiles class="strip" /></div>

    @if (onSale.products(); as products) {
      @for (row of rows(); track row.key) { <app-product-row [title]="row.title" [products]="row.products" [all]="row.all" /> }
      @if (!products.length) { <app-empty icon="basket" title="Nothing on sale yet" text="New harvests appear here as soon as farmers list them." /> }
    } @else { <div class="pad"><app-loading [error]="error()" (retry)="load()" /></div> }

    @if (!auth.user()) {
      <section class="sell">
        <img src="photos/growing.webp" alt="A farmer smiling as she plants seedlings" loading="lazy" />
        <div>
          <h2>Got a harvest to sell?</h2>
          <p>List it with a photo and a price. We check it, buyers order it, and you're paid on delivery.</p>
          <a class="btn sun" routerLink="/sign-up" [queryParams]="{ as: 'farmer' }"><app-icon name="tractor" />Start selling</a>
        </div>
      </section>
    }`,
  styles: `
    :host { display: grid; gap: clamp(1.4rem, 3vw, 2.2rem); grid-template-columns: minmax(0, 1fr); }
    .pad { margin-inline: var(--gutter); }
    app-announcements:empty { display: none; }
    .sell { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: center; margin-inline: var(--gutter); overflow: hidden; border-radius: 24px; background: #0f3a1f; color: #fff; }
    .sell img { width: 100%; height: 100%; max-height: 340px; object-fit: cover; }
    .sell div { display: grid; justify-items: start; gap: 1rem; padding: clamp(1.25rem, 4vw, 3rem); }
    .sell h2 { font-size: clamp(1.6rem, 1.3rem + 1.2vw, 2.3rem); }
    .sell p { color: #dcebd9; max-width: 44ch; }
    @media (max-width: 760px) { .sell { grid-template-columns: minmax(0, 1fr); } .sell img { height: 200px; } }
  `,
})
export class Shop {
  protected auth = inject(Auth);
  protected onSale = inject(OnSale);
  protected error = signal('');
  private available = computed(() => (this.onSale.products() ?? []).filter((product) => product.quantity > 0));

  /** One recent product with a photo from each of a few categories. */
  protected featured = computed(() => {
    const picks = new Map<string, Product>();
    for (const product of this.available()) if (product.imageId && !picks.has(product.category)) picks.set(product.category, product);
    return [...picks.values()].slice(0, 5);
  });

  protected rows = computed(() => {
    const state = this.auth.user()?.state;
    const near = this.available().filter((product) => state && product.location === state);
    const rows = SHELVES.map(({ key, title, has }) => ({ key, title, products: this.available().filter(has), all: { shelf: key } as Record<string, string> }));
    if (near.length > 1) rows.splice(1, 0, { key: 'near', title: `From farms in ${state}`, products: near, all: { location: state! } });
    return rows.filter((row) => row.products.length).map((row) => ({ ...row, products: row.products.slice(0, ROW_LENGTH) }));
  });

  private destroyed = takeUntilDestroyed<Product[]>();

  constructor() {
    this.load();
  }

  protected load(): void {
    this.error.set('');
    this.onSale.load().pipe(this.destroyed).subscribe({ error: (err) => this.error.set(errorMessage(err)) });
  }
}
