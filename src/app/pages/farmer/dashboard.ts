import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Loader } from '../../core/loader';
import { Announcements } from '../../ui/announcements';
import { Icon } from '../../ui/icon';
import { MonthChart } from '../../ui/month-chart';
import { NairaPipe } from '../../ui/pipes';
import { Stat } from '../../ui/stat';
import { Loading } from '../../ui/state';

@Component({
  selector: 'app-farmer-dashboard',
  imports: [RouterLink, Announcements, Icon, MonthChart, NairaPipe, Stat, Loading],
  template: `
    <div class="page">
      <div class="page-head">
        <div><h1>Hello, {{ auth.user()?.username }}</h1><p>Your farm's trade at a glance.</p></div>
        <a class="btn" routerLink="/farmer/products/new"><app-icon name="add" />List a product</a>
      </div>
      <app-announcements />
      @if (stats.data(); as s) {
        <div class="stats">
          <app-stat label="New orders" [value]="s.orders.pending" [note]="s.orders.pending ? 'Waiting for your answer' : 'All answered'" [attention]="s.orders.pending > 0" link="/farmer/orders" [query]="{ status: 'pending' }" />
          <app-stat label="To deliver" [value]="s.orders.inProgress" link="/farmer/orders" [query]="{ status: 'active' }" />
          <app-stat label="Live products" [value]="s.products!.approved" [note]="productNote(s.products!)" link="/farmer/products" />
          <app-stat label="Earned so far" [value]="s.orders.value | naira: 'short'" note="From delivered orders" link="/farmer/orders" [query]="{ status: 'delivered' }" />
        </div>
        <div class="card"><app-month-chart title="Earnings by month" emptyText="Your earnings show here once a buyer confirms their first delivery." [months]="s.months" /></div>
      } @else { <app-loading [error]="stats.error()" (retry)="stats.load()" /> }
    </div>`,
})
export class FarmerDashboard {
  protected auth = inject(Auth);
  protected stats = new Loader(inject(Api).stats);

  protected productNote({ pending, soldOut }: { pending: number; soldOut: number }): string {
    return [pending && `${pending} awaiting approval`, soldOut && `${soldOut} sold out`].filter(Boolean).join(', ');
  }
}
