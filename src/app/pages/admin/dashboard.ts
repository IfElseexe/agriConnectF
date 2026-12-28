import { Component, inject } from '@angular/core';
import { Api } from '../../core/api';
import { Loader } from '../../core/loader';
import { Banner } from '../../ui/banner';
import { MonthChart } from '../../ui/month-chart';
import { NairaPipe } from '../../ui/pipes';
import { Stat } from '../../ui/stat';
import { Loading } from '../../ui/state';

@Component({
  selector: 'app-admin-dashboard',
  imports: [Banner, MonthChart, NairaPipe, Stat, Loading],
  template: `
    <div class="page">
      <app-banner photo="admin" title="Overview" text="What needs you, and how the market is doing." />
      @if (stats.data(); as s) {
        <div class="stats">
          <app-stat icon="box" tone="wait" label="Products to review" [value]="s.products!.pending" [attention]="s.products!.pending > 0" link="/admin/products" />
          <app-stat icon="alert" tone="bad" label="Open problems" [value]="s.disputes!.open" [attention]="s.disputes!.open > 0" link="/admin/orders" [query]="{ status: 'problems' }" />
        </div>
        <div class="stats">
          <app-stat icon="wallet" label="Traded so far" [value]="s.orders.value | naira: 'short'" note="Delivered orders" link="/admin/orders" [query]="{ status: 'delivered' }" />
          <app-stat icon="truck" tone="info" label="Orders in progress" [value]="s.orders.pending + s.orders.inProgress" link="/admin/orders" [query]="{ status: 'active' }" />
          <app-stat icon="leaf" label="Live products" [value]="s.products!.approved" link="/admin/products" [query]="{ status: 'approved' }" />
          <app-stat icon="tractor" tone="wait" label="Farmers" [value]="s.users!.farmers" link="/admin/users" [query]="{ role: 'farmer' }" />
          <app-stat icon="basket" tone="info" label="Buyers" [value]="s.users!.buyers" link="/admin/users" [query]="{ role: 'buyer' }" />
        </div>
        <div class="card"><app-month-chart title="Delivered orders by month" emptyText="Trade shows here once the first order is delivered." [months]="s.months" /></div>
      } @else { <app-loading [error]="stats.error()" (retry)="stats.load()" /> }
    </div>`,
})
export class AdminDashboard {
  protected stats = new Loader(inject(Api).stats);
}
