import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Loader } from '../../core/loader';
import { Announcements } from '../../ui/announcements';
import { Icon } from '../../ui/icon';
import { MonthChart } from '../../ui/month-chart';
import { NairaPipe } from '../../ui/pipes';
import { ProductCard } from '../../ui/product-card';
import { Stat } from '../../ui/stat';
import { Loading } from '../../ui/state';

@Component({
  selector: 'app-buyer-dashboard',
  imports: [RouterLink, Announcements, Icon, MonthChart, NairaPipe, ProductCard, Stat, Loading],
  template: `
    <div class="page">
      <div class="page-head">
        <div><h1>Hello, {{ auth.user()?.username }}</h1><p>Here is what's happening with your orders.</p></div>
        <a class="btn" routerLink="/buyer/market"><app-icon name="basket" />Browse the market</a>
      </div>
      <app-announcements />
      @if (stats.data(); as s) {
        <div class="stats">
          <app-stat label="Waiting for the farmer" [value]="s.orders.pending" link="/buyer/orders" [query]="{ status: 'pending' }" />
          <app-stat label="On the move" [value]="s.orders.inProgress" link="/buyer/orders" [query]="{ status: 'active' }" />
          <app-stat label="Delivered" [value]="s.orders.delivered" link="/buyer/orders" [query]="{ status: 'delivered' }" />
          <app-stat label="Total spent" [value]="s.orders.value | naira: 'short'" link="/buyer/orders" />
        </div>
        @if (s.orders.value) {
          <div class="card"><app-month-chart title="Spending by month" emptyText="Nothing in the last six months." [months]="s.months" /></div>
        }
      } @else { <app-loading [error]="stats.error()" (retry)="stats.load()" /> }

      @if (market.data(); as products) {
        @if (products.length) {
          <div class="row between"><h2>New on the market</h2><a routerLink="/buyer/market">See everything</a></div>
          <div class="grid">
            @for (product of products.slice(0, 4); track product.id) { <app-product-card [product]="product" [link]="['/buyer/market', product.id]" /> }
          </div>
        }
      }
    </div>`,
})
export class BuyerDashboard {
  private api = inject(Api);
  protected auth = inject(Auth);
  protected stats = new Loader(this.api.stats);
  protected market = new Loader(() => this.api.market());
}
