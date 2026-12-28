import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Loader } from '../../core/loader';
import { Announcements } from '../../ui/announcements';
import { Banner } from '../../ui/banner';
import { Icon } from '../../ui/icon';
import { MonthChart } from '../../ui/month-chart';
import { NairaPipe } from '../../ui/pipes';
import { Stat } from '../../ui/stat';
import { Loading } from '../../ui/state';

@Component({
  selector: 'app-farmer-dashboard',
  imports: [RouterLink, Announcements, Banner, Icon, MonthChart, NairaPipe, Stat, Loading],
  template: `
    <div class="page">
      <app-banner photo="farmer" [title]="'Hello, ' + auth.user()?.username" text="List your harvest and reach buyers across Nigeria.">
        <a class="btn sun" routerLink="/farmer/products/new"><app-icon name="add" />List a product</a>
      </app-banner>
      <app-announcements />
      @if (stats.data(); as s) {
        <div class="stats">
          <app-stat icon="receipt" tone="wait" label="New orders" [value]="s.orders.pending" [note]="s.orders.pending ? 'Waiting for your answer' : 'All answered'" [attention]="s.orders.pending > 0" link="/farmer/orders" [query]="{ status: 'pending' }" />
          <app-stat icon="truck" tone="info" label="To deliver" [value]="s.orders.inProgress" link="/farmer/orders" [query]="{ status: 'active' }" />
          <app-stat icon="box" label="Live products" [value]="s.products!.approved" [note]="productNote(s.products!)" link="/farmer/products" />
          <app-stat icon="wallet" tone="bad" label="Earned so far" [value]="s.orders.value | naira: 'short'" note="From delivered orders" link="/farmer/orders" [query]="{ status: 'delivered' }" />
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
