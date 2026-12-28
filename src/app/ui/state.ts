import { Component, input, output } from '@angular/core';
import { Icon, IconName } from './icon';

/** Fills a page area that has nothing to list yet. Buttons or links go inside. */
@Component({
  selector: 'app-empty',
  imports: [Icon],
  template: `
    <div class="empty">
      <app-icon [name]="icon()" />
      <h2>{{ title() }}</h2>
      <p>{{ text() }}</p>
      <ng-content />
    </div>`,
})
export class Empty {
  icon = input<IconName>('leaf');
  title = input.required<string>();
  text = input('');
}

/** Loading placeholder, or the error with a retry button. */
@Component({
  selector: 'app-loading',
  imports: [Icon],
  template: `
    @if (error()) {
      <div class="empty" role="alert">
        <app-icon name="alert" />
        <h2>This didn't load</h2>
        <p>{{ error() }}</p>
        <button class="btn" (click)="retry.emit()">Try again</button>
      </div>
    } @else {
      <div class="skeletons" role="status" aria-label="Loading"><i></i><i></i><i></i></div>
    }`,
})
export class Loading {
  error = input('');
  retry = output();
}
