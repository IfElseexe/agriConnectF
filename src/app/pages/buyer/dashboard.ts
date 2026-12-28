import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Loader } from '../../core/loader';
import { Announcements } from '../../ui/announcements';
import { Banner } from '../../ui/banner';
import { CategoryTiles } from '../../ui/category-tiles';
import { Icon } from '../../ui/icon';
import { MonthChart } from '../../ui/month-chart';
import { NairaPipe } from '../../ui/pipes';
import { ProductCard } from '../../ui/product-card';
import { Stat } from '../../ui/stat';
import { Loading } from '../../ui/state';

@Component({
  selector: 'app-buyer-dashboard',
  imports: [RouterLink, Announcements, Banner, CategoryTiles, Icon, MonthChart, NairaPipe, ProductCard, Stat, Loading],
  template: `
    <div class="page">
      <app-banner photo="buyer" [title]="'Hello, ' + auth.user()?.username" text="Fresh harvests are in. See what farmers are selling today.">
        <a class="btn sun" routerLink="/buyer/market"><app-icon name="basket" />Browse the market</a>
      </app-banner>
      <app-announcements />
      @if (stats.data(); as s) {
        <div class="stats">
          <app-stat icon="receipt" tone="wait" label="Waiting for the farmer" [value]="s.orders.pending" link="/buyer/orders" [query]="{ status: 'pending' }" />
          <app-stat icon="truck" tone="info" label="On the move" [value]="s.orders.inProgress" link="/buyer/orders" [query]="{ status: 'active' }" />
          <app-stat icon="check" label="Delivered" [value]="s.orders.delivered" link="/buyer/orders" [query]="{ status: 'delivered' }" />
          <app-stat icon="wallet" tone="bad" label="Total spent" [value]="s.orders.value | naira: 'short'" link="/buyer/orders" />
        </div>
        @if (s.orders.value) {
          <div class="card"><app-month-chart title="Spending by month" emptyText="Nothing in the last six months." [months]="s.months" /></div>
        }
      } @else { <app-loading [error]="stats.error()" (retry)="stats.load()" /> }

      <div class="row between"><h2>Shop by category</h2><a routerLink="/buyer/market">See everything</a></div>
      <app-category-tiles class="strip" />

      @if (market.data(); as products) {
        @if (products.length) {
          <h2>New on the market</h2>
          <div class="grid">
            @for (product of products.slice(0, 8); track product.id) { <app-product-card [product]="product" [link]="['/buyer/market', product.id]" /> }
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
