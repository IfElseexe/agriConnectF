import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, catchError, debounceTime, of, switchMap } from 'rxjs';
import { Api, ProductSearch, errorMessage } from '../../core/api';
import { Product } from '../../core/models';
import { CategoryTiles } from '../../ui/category-tiles';
import { Icon } from '../../ui/icon';
import { ProductCard } from '../../ui/product-card';
import { Empty, Loading } from '../../ui/state';

@Component({
  selector: 'app-market',
  imports: [FormsModule, CategoryTiles, Icon, ProductCard, Empty, Loading],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>{{ category() || 'Market' }}</h1><p>Everything on sale, straight from the farm.</p></div></div>
      <app-category-tiles class="strip" [selected]="category() ?? ''" />
      <div class="filters">
        <label class="search"><app-icon name="search" /><input class="input" type="search" placeholder="Search crops or farmers" aria-label="Search" [(ngModel)]="search" /></label>
        <select class="input" aria-label="State" [(ngModel)]="location">
          <option value="">All states</option>
          @for (s of options()?.states; track s) { <option [value]="s">{{ s }}</option> }
        </select>
        <select class="input" aria-label="Sort by" [(ngModel)]="sort">
          <option value="newest">Newest</option>
          <option value="price-asc">Lowest price</option>
          <option value="price-desc">Highest price</option>
        </select>
      </div>

      @if (products(); as list) {
        <div class="grid">
          @for (product of list; track product.id) { <app-product-card [product]="product" [link]="['/buyer/market', product.id]" /> }
        </div>
        @if (!list.length) {
          @if (filtered()) {
            <app-empty icon="search" title="No matches" text="Try another word or category, or clear the filters to see everything."><button class="btn quiet" (click)="clear()">Clear filters</button></app-empty>
          } @else {
            <app-empty icon="basket" title="Nothing on sale yet" text="New harvests appear here as soon as farmers list them." />
          }
        }
      } @else { <app-loading [error]="error()" (retry)="reload()" /> }
    </div>`,
})
export class Market {
  private api = inject(Api);
  private router = inject(Router);
  protected options = toSignal(this.api.options.pipe(catchError(() => of(null))));
  protected products = signal<Product[] | null>(null);
  protected error = signal('');

  protected search = signal('');
  protected location = signal('');
  protected sort = signal('newest');
  protected filtered = () => !!(this.search().trim() || this.category() || this.location());

  /** From the address, so category links and the back button work. */
  category = input<string>();

  private query$ = new Subject<ProductSearch>();

  constructor() {
    this.query$
      .pipe(
        debounceTime(250),
        switchMap((query) => this.api.market(query).pipe(catchError((err) => {
          this.error.set(errorMessage(err));
          return of(null);
        }))),
        takeUntilDestroyed()
      )
      .subscribe((products) => this.products.set(products));

    effect(() => {
      const query = this.query();
      untracked(() => this.run(query));
    });
  }

  protected reload = () => this.run(this.query());

  protected clear(): void {
    this.search.set('');
    this.router.navigate([], { queryParams: {} });
    this.location.set('');
  }

  private run(query: ProductSearch): void {
    this.error.set('');
    this.query$.next(query);
  }

  private query(): ProductSearch {
    const all = { search: this.search().trim(), category: this.category(), location: this.location(), sort: this.sort() };
    return Object.fromEntries(Object.entries(all).filter(([, value]) => value));
  }
}
