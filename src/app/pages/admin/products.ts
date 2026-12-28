import { DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api } from '../../core/api';
import { Loader } from '../../core/loader';
import { Product, ProductStatus } from '../../core/models';
import { Badge } from '../../ui/badge';
import { Dialogs } from '../../ui/dialogs';
import { Icon } from '../../ui/icon';
import { NairaPipe, OnePipe, PhotoPipe } from '../../ui/pipes';
import { Empty, Loading } from '../../ui/state';
import { Toasts } from '../../ui/toasts';

const FILTERS: { key: ProductStatus | 'all'; label: string }[] = [
  { key: 'pending', label: 'To review' },
  { key: 'approved', label: 'Live' },
  { key: 'flagged', label: 'Flagged' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All' },
];

@Component({
  selector: 'app-admin-products',
  imports: [DatePipe, FormsModule, Badge, Icon, NairaPipe, OnePipe, PhotoPipe, Empty, Loading],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>Products</h1><p>Check new listings before buyers see them.</p></div></div>
      <div class="filters"><label class="search"><app-icon name="search" /><input class="input" type="search" placeholder="Search products or farmers" aria-label="Search" [(ngModel)]="search" /></label></div>
      @if (products.data(); as list) {
        <div class="chips">
          @for (f of filters; track f.key) { <button class="chip" [class.on]="filter() === f.key" [attr.aria-pressed]="filter() === f.key" (click)="filter.set(f.key)">{{ f.label }} {{ count(list, f.key) }}</button> }
        </div>
        <div class="stack">
          @for (p of shown(); track p.id) {
            <article class="card">
              <img [src]="p.imageId | photo" alt="" loading="lazy" />
              <div class="about">
                <div class="row"><h2>{{ p.name }}</h2><app-badge [status]="p.status" /></div>
                <p><strong>{{ p.price | naira }}</strong> per {{ p.unit | one }}, {{ p.quantity }} {{ p.unit }} in stock</p>
                <p class="muted">{{ p.farmerName }}, {{ p.category }}@if (p.variety) { <span>, {{ p.variety }}</span> }@if (p.location) { <span>, {{ p.location }}</span> }. Listed {{ p.createdAt | date: 'd MMM y' }}.</p>
                @if (p.description) { <p class="text">{{ p.description }}</p> }
                @if (p.certifications.length) { <p class="muted">Claims: {{ p.certifications.join(', ') }}</p> }
              </div>
              <div class="row">
                @if (p.status !== 'approved') { <button class="btn small" (click)="setStatus(p, 'approved')"><app-icon name="check" />Approve</button> }
                @if (p.status === 'pending') { <button class="btn quiet small" (click)="setStatus(p, 'rejected')">Reject</button> }
                @if (p.status === 'approved') { <button class="btn quiet small" (click)="setStatus(p, 'flagged')"><app-icon name="flag" />Take down</button> }
                <button class="icon-btn" [attr.aria-label]="'Delete ' + p.name" (click)="remove(p)"><app-icon name="trash" /></button>
              </div>
            </article>
          } @empty {
            @if (filter() === 'pending' && !search()) { <app-empty icon="check" title="All caught up" text="There is nothing waiting for review." /> }
            @else { <app-empty icon="search" title="No products here" text="Try another filter or search." /> }
          }
        </div>
      } @else { <app-loading [error]="products.error()" (retry)="products.load()" /> }
    </div>`,
  styles: `
    article { display: flex; flex-wrap: wrap; gap: 1.25rem; align-items: start; }
    img { width: 130px; height: 100px; border-radius: 10px; object-fit: cover; background: var(--sunk); }
    .about { flex: 1 1 260px; min-width: 0; display: grid; gap: 0.25rem; }
    .text { white-space: pre-line; overflow-wrap: anywhere; }
  `,
})
export class AdminProducts {
  private api = inject(Api);
  private dialogs = inject(Dialogs);
  private toasts = inject(Toasts);

  status = input<string>();
  protected filters = FILTERS;
  protected filter = linkedSignal(() => FILTERS.find((f) => f.key === this.status())?.key ?? 'pending');
  protected search = signal('');
  protected products = new Loader(this.api.allProducts);

  protected shown = computed(() => {
    const words = this.search().trim().toLowerCase();
    return (this.products.data() ?? []).filter(
      (p) => (this.filter() === 'all' || p.status === this.filter()) && `${p.name} ${p.farmerName}`.toLowerCase().includes(words)
    );
  });
  protected count = (list: Product[], key: string) => (key === 'all' ? list : list.filter((p) => p.status === key)).length;

  protected setStatus(product: Product, status: Exclude<ProductStatus, 'pending'>): void {
    const done = { approved: 'is now live', rejected: 'was rejected', flagged: 'was taken down' }[status];
    this.api.setProductStatus(product.id, status).subscribe({
      next: () => {
        this.products.update((list) => list.map((p) => (p.id === product.id ? { ...p, status } : p)));
        this.toasts.show(`${product.name} ${done}`);
      },
      error: this.toasts.error,
    });
  }

  protected async remove(product: Product): Promise<void> {
    const sure = await this.dialogs.open({ title: `Delete ${product.name}?`, text: 'This removes it for good. To hide it instead, take it down.', action: 'Delete', danger: true });
    if (!sure) return;
    this.api.deleteProduct(product.id).subscribe({
      next: () => this.products.update((list) => list.filter((p) => p.id !== product.id)),
      error: this.toasts.error,
    });
  }
}
