import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon, IconName } from './icon';

/** One headline figure, linking to the page behind it. */
@Component({
  selector: 'app-stat',
  imports: [RouterLink, Icon],
  template: `
    <a class="card stat" [routerLink]="link()" [queryParams]="query()" [class.attention]="attention()">
      <app-icon [name]="icon()" [attr.data-tone]="tone()" />
      <span>{{ label() }}</span>
      <strong>{{ value() }}</strong>
      @if (note()) { <small>{{ note() }}</small> }
    </a>`,
})
export class Stat {
  label = input.required<string>();
  value = input.required<string | number>();
  link = input.required<string>();
  icon = input.required<IconName>();
  tone = input<'good' | 'wait' | 'info' | 'bad'>('good');
  query = input<Record<string, string>>();
  note = input('');
  /** Highlights a figure that is waiting for this user. */
  attention = input(false);
}
