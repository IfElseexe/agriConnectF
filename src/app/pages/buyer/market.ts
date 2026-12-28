import { Component, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Subject, catchError, debounceTime, of, switchMap } from 'rxjs';
import { Api, ProductSearch, errorMessage } from '../../core/api';
import { Product } from '../../core/models';
import { Icon } from '../../ui/icon';
import { ProductCard } from '../../ui/product-card';
import { Empty, Loading } from '../../ui/state';

@Component({
  selector: 'app-market',
  imports: [FormsModule, Icon, ProductCard, Empty, Loading],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>Market</h1><p>Everything on sale, straight from the farm.</p></div></div>
      <div class="filters">
        <label class="search"><app-icon name="search" /><input class="input" type="search" placeholder="Search crops or farmers" aria-label="Search" [(ngModel)]="search" /></label>
        <select class="input" aria-label="Category" [(ngModel)]="category">
          <option value="">All categories</option>
          @for (c of options()?.categories; track c) { <option [value]="c">{{ c }}</option> }
        </select>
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
            <app-empty icon="search" title="No matches" text="Try another word, or clear the filters to see everything."><button class="btn quiet" (click)="clear()">Clear filters</button></app-empty>
          } @else {
            <app-empty icon="basket" title="Nothing on sale yet" text="New harvests appear here as soon as farmers list them." />
          }
        }
      } @else { <app-loading [error]="error()" (retry)="reload()" /> }
    </div>`,
})
export class Market {
  private api = inject(Api);
  protected options = toSignal(this.api.options.pipe(catchError(() => of(null))));
  protected products = signal<Product[] | null>(null);
  protected error = signal('');

  protected search = signal('');
  protected category = signal('');
  protected location = signal('');
  protected sort = signal('newest');
  protected filtered = () => !!(this.search().trim() || this.category() || this.location());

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
    this.category.set('');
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
