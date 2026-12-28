import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** One headline figure, linking to the page behind it. */
@Component({
  selector: 'app-stat',
  imports: [RouterLink],
  template: `
    <a class="card stat" [routerLink]="link()" [queryParams]="query()" [class.attention]="attention()">
      <span>{{ label() }}</span>
      <strong>{{ value() }}</strong>
      @if (note()) { <small>{{ note() }}</small> }
    </a>`,
})
export class Stat {
  label = input.required<string>();
  value = input.required<string | number>();
  link = input.required<string>();
  query = input<Record<string, string>>();
  note = input('');
  /** Highlights a figure that is waiting for this user. */
  attention = input(false);
}
