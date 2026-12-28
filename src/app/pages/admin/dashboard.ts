import { Component, inject } from '@angular/core';
import { Api } from '../../core/api';
import { Loader } from '../../core/loader';
import { MonthChart } from '../../ui/month-chart';
import { NairaPipe } from '../../ui/pipes';
import { Stat } from '../../ui/stat';
import { Loading } from '../../ui/state';

@Component({
  selector: 'app-admin-dashboard',
  imports: [MonthChart, NairaPipe, Stat, Loading],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>Overview</h1><p>What needs you, and how the market is doing.</p></div></div>
      @if (stats.data(); as s) {
        <div class="stats">
          <app-stat label="Products to review" [value]="s.products!.pending" [attention]="s.products!.pending > 0" link="/admin/products" />
          <app-stat label="Open problems" [value]="s.disputes!.open" [attention]="s.disputes!.open > 0" link="/admin/orders" [query]="{ status: 'problems' }" />
        </div>
        <div class="stats">
          <app-stat label="Traded so far" [value]="s.orders.value | naira: 'short'" note="Delivered orders" link="/admin/orders" [query]="{ status: 'delivered' }" />
          <app-stat label="Orders in progress" [value]="s.orders.pending + s.orders.inProgress" link="/admin/orders" [query]="{ status: 'active' }" />
          <app-stat label="Live products" [value]="s.products!.approved" link="/admin/products" [query]="{ status: 'approved' }" />
          <app-stat label="Farmers" [value]="s.users!.farmers" link="/admin/users" [query]="{ role: 'farmer' }" />
          <app-stat label="Buyers" [value]="s.users!.buyers" link="/admin/users" [query]="{ role: 'buyer' }" />
        </div>
        <div class="card"><app-month-chart title="Delivered orders by month" emptyText="Trade shows here once the first order is delivered." [months]="s.months" /></div>
      } @else { <app-loading [error]="stats.error()" (retry)="stats.load()" /> }
    </div>`,
})
export class AdminDashboard {
  protected stats = new Loader(inject(Api).stats);
}
