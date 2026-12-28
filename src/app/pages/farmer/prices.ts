import { Component, inject } from '@angular/core';
import { Api } from '../../core/api';
import { Loader } from '../../core/loader';
import { NairaPipe } from '../../ui/pipes';
import { Empty, Loading } from '../../ui/state';

@Component({
  selector: 'app-prices',
  imports: [NairaPipe, Empty, Loading],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>Market prices</h1><p>What farmers are asking on AgriConnect right now, to help you set your own price.</p></div></div>
      @if (prices.data(); as rows) {
        @if (rows.length) {
          <div class="card table-wrap">
            <table>
              <thead><tr><th>Category</th><th>Sold by</th><th class="num">Lowest</th><th class="num">Average</th><th class="num">Highest</th><th class="num">Products</th></tr></thead>
              <tbody>
                @for (row of rows; track row.category + row.unit) {
                  <tr><td><strong>{{ row.category }}</strong></td><td>{{ row.unit }}</td><td class="num">{{ row.lowest | naira }}</td><td class="num"><strong>{{ row.average | naira }}</strong></td><td class="num">{{ row.highest | naira }}</td><td class="num">{{ row.listings }}</td></tr>
                }
              </tbody>
            </table>
          </div>
        } @else { <app-empty icon="prices" title="No prices yet" text="Prices appear once products are live on the market." /> }
      } @else { <app-loading [error]="prices.error()" (retry)="prices.load()" /> }
    </div>`,
})
export class Prices {
  protected prices = new Loader(inject(Api).marketPrices);
}
