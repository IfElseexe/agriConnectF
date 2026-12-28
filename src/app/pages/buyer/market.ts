import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Subject, catchError, of, switchMap } from 'rxjs';
import { Api, ProductSearch, errorMessage } from '../../core/api';
import { Product } from '../../core/models';
import { SHELVES } from '../../core/shelves';
import { CategoryTiles } from '../../ui/category-tiles';
import { ProductCard } from '../../ui/product-card';
import { Empty, Loading } from '../../ui/state';

/** Every product, or the ones that match. All filters live in the address, so links and Back work. */
@Component({
  selector: 'app-market',
  imports: [CategoryTiles, ProductCard, Empty, Loading],
  template: `
    <div class="page">
      <div class="page-head">
        <div><h1>{{ title() }}</h1><p>{{ products() ? shown().length + (shown().length === 1 ? ' product' : ' products') : 'Loading' }}</p></div>
        <div class="filters">
          <select class="input" aria-label="State" [value]="location() ?? ''" (change)="set('location', $event)">
            <option value="">All states</option>
            @for (s of options()?.states; track s) { <option [value]="s" [selected]="s === location()">{{ s }}</option> }
          </select>
          <select class="input" aria-label="Sort by" [value]="sort() ?? ''" (change)="set('sort', $event)">
            <option value="">Newest</option>
            <option value="price-asc" [selected]="sort() === 'price-asc'">Lowest price</option>
            <option value="price-desc" [selected]="sort() === 'price-desc'">Highest price</option>
          </select>
          @if (filtered()) { <button class="btn quiet" (click)="clear()">Clear filters</button> }
        </div>
      </div>
      <app-category-tiles class="strip" [selected]="category() ?? ''" />

      @if (products()) {
        <div class="grid">
          @for (product of shown(); track product.id) { <app-product-card [product]="product" /> }
        </div>
        @if (!shown().length) {
          @if (filtered()) {
            <app-empty icon="search" title="No matches" text="Try another word, category or state, or clear the filters to see everything."><button class="btn" (click)="clear()">See everything</button></app-empty>
          } @else {
            <app-empty icon="basket" title="Nothing on sale yet" text="New harvests appear here as soon as farmers list them." />
          }
        }
      } @else { <app-loading [error]="error()" (retry)="run(query())" /> }
    </div>`,
})
export class Market {
  private api = inject(Api);
  private router = inject(Router);
  protected options = toSignal(this.api.options.pipe(catchError(() => of(null))));

  // From the address
  search = input<string>();
  category = input<string>();
  location = input<string>();
  sort = input<string>();
  /** A row of the shop, from its "See all" link. */
  shelf = input<string>();

  protected products = signal<Product[] | null>(null);
  protected error = signal('');
  private row = computed(() => SHELVES.find((shelf) => shelf.key === this.shelf()));
  protected shown = computed(() => (this.products() ?? []).filter(this.row()?.has ?? (() => true)));
  protected filtered = () => !!(this.search() || this.category() || this.location() || this.row());
  protected title = () => (this.search() ? `Results for "${this.search()}"` : (this.category() ?? this.row()?.title ?? 'Everything on sale'));

  protected query = computed<ProductSearch>(() => {
    const all = { search: this.search(), category: this.category(), location: this.location(), sort: this.sort() };
    return Object.fromEntries(Object.entries(all).filter(([, value]) => value));
  });
  private queries = new Subject<ProductSearch>();

  constructor() {
    this.queries
      .pipe(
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

  protected run(query: ProductSearch): void {
    this.error.set('');
    this.queries.next(query);
  }

  protected set(name: 'location' | 'sort', event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.router.navigate([], { queryParams: { [name]: value || null }, queryParamsHandling: 'merge' });
  }

  protected clear = () => this.router.navigate([], { queryParams: {} });
}
