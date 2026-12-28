import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Api } from '../core/api';
import { Announcement } from '../core/models';
import { Icon } from './icon';

/** The latest news from the AgriConnect team. Shows nothing when there is none. */
@Component({
  selector: 'app-announcements',
  imports: [DatePipe, Icon],
  template: `
    @for (item of items(); track item.id) {
      <article class="notice">
        <app-icon name="megaphone" />
        <div>
          <strong>{{ item.title }}</strong>
          <p>{{ item.body }}</p>
          <small class="muted">{{ item.createdAt | date: 'd MMM y' }}</small>
        </div>
      </article>
    }`,
})
export class Announcements {
  protected items = signal<Announcement[]>([]);

  constructor() {
    // Extra information, so a failure here stays quiet
    inject(Api).announcements().subscribe({ next: (all) => this.items.set(all.slice(0, 2)), error: () => {} });
  }
}
