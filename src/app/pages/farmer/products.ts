import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Loader } from '../../core/loader';
import { Product } from '../../core/models';
import { Badge } from '../../ui/badge';
import { Dialogs } from '../../ui/dialogs';
import { Icon } from '../../ui/icon';
import { NairaPipe, OnePipe, PhotoPipe } from '../../ui/pipes';
import { Empty, Loading } from '../../ui/state';
import { Toasts } from '../../ui/toasts';

const FILTERS = {
  all: { label: 'All', test: () => true },
  live: { label: 'Live', test: (p: Product) => p.status === 'approved' && p.quantity > 0 },
  pending: { label: 'Awaiting approval', test: (p: Product) => p.status === 'pending' },
  'sold-out': { label: 'Sold out', test: (p: Product) => p.quantity === 0 },
  attention: { label: 'Not accepted', test: (p: Product) => p.status === 'rejected' || p.status === 'flagged' },
};
type Filter = keyof typeof FILTERS;

@Component({
  selector: 'app-my-products',
  imports: [DatePipe, RouterLink, Badge, Icon, NairaPipe, OnePipe, PhotoPipe, Empty, Loading],
  template: `
    <div class="page">
      <div class="page-head">
        <div><h1>My products</h1><p>Stock goes down by itself as orders come in.</p></div>
        <a class="btn" routerLink="/farmer/products/new"><app-icon name="add" />List a product</a>
      </div>
      @if (products.data(); as list) {
        @if (list.length) {
          <div class="chips">
            @for (f of filters(); track f.key) { <button class="chip" [class.on]="filter() === f.key" [attr.aria-pressed]="filter() === f.key" (click)="filter.set(f.key)">{{ f.label }} {{ f.count }}</button> }
          </div>
          <div class="grid">
            @for (p of shown(); track p.id) {
              <article class="card product">
                <div class="photo"><img [src]="p.imageId | photo" alt="" loading="lazy" /><app-badge [status]="p.status === 'approved' && !p.quantity ? 'sold-out' : p.status" /></div>
                <div class="info">
                  <h3>{{ p.name }}</h3>
                  <span class="price">{{ p.price | naira }} <small>per {{ p.unit | one }}</small></span>
                  <small class="muted">{{ p.quantity }} {{ p.unit }} left</small>
                  @if (p.harvestStart) { <small class="muted">Harvest from {{ p.harvestStart | date: 'd MMM y' }}</small> }
                  @if (p.status === 'rejected' || p.status === 'flagged') { <small class="error">Not shown to buyers. Edit the details to send it for approval again.</small> }
                </div>
                <div class="actions">
                  <a class="btn quiet small" [routerLink]="['/farmer/products', p.id]"><app-icon name="edit" />Edit</a>
                  <button class="icon-btn" [attr.aria-label]="'Delete ' + p.name" (click)="remove(p)"><app-icon name="trash" /></button>
                </div>
              </article>
            }
          </div>
        } @else {
          <app-empty icon="box" title="List your first harvest" text="Add a photo, a price and how much you have. We check it, then buyers can order."><a class="btn" routerLink="/farmer/products/new">List a product</a></app-empty>
        }
      } @else { <app-loading [error]="products.error()" (retry)="products.load()" /> }
    </div>`,
})
export class MyProducts {
  private api = inject(Api);
  private dialogs = inject(Dialogs);
  private toasts = inject(Toasts);
  protected products = new Loader(this.api.myProducts);
  protected filter = signal<Filter>('all');

  protected filters = computed(() =>
    (Object.keys(FILTERS) as Filter[])
      .map((key) => ({ key, label: FILTERS[key].label, count: (this.products.data() ?? []).filter(FILTERS[key].test).length }))
      .filter((f) => f.count || f.key === 'all' || f.key === this.filter())
  );
  protected shown = computed(() => (this.products.data() ?? []).filter(FILTERS[this.filter()].test));

  protected async remove(product: Product): Promise<void> {
    const sure = await this.dialogs.open({ title: `Delete ${product.name}?`, text: 'Buyers will no longer see it. Existing orders are not affected.', action: 'Delete', danger: true });
    if (!sure) return;
    this.api.deleteProduct(product.id).subscribe({
      next: () => this.products.update((list) => list.filter((p) => p.id !== product.id)),
      error: this.toasts.error,
    });
  }
}
