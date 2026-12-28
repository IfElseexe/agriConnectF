import { Component, inject } from '@angular/core';
import { Api } from '../../core/api';
import { Loader } from '../../core/loader';
import { MonthChart } from '../../ui/month-chart';
import { NairaPipe } from '../../ui/pipes';
import { Stat } from '../../ui/stat';
import { Loading } from '../../ui/state';

/** What a buyer has ordered and spent. */
@Component({
  selector: 'app-activity',
  imports: [MonthChart, NairaPipe, Stat, Loading],
  template: `
    <div class="page">
      <h1>Your activity</h1>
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
    </div>`,
})
export class Activity {
  protected stats = new Loader(inject(Api).stats);
}
