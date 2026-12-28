import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Api } from '../../core/api';
import { Loader } from '../../core/loader';
import { Announcement } from '../../core/models';
import { Dialogs } from '../../ui/dialogs';
import { FieldError } from '../../ui/fields';
import { Icon } from '../../ui/icon';
import { Empty, Loading } from '../../ui/state';
import { Toasts } from '../../ui/toasts';

@Component({
  selector: 'app-admin-announcements',
  imports: [DatePipe, ReactiveFormsModule, FieldError, Icon, Empty, Loading],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>Announcements</h1><p>People see the two latest ones on their home page.</p></div></div>
      <div class="split">
        <div class="stack">
          @if (items.data(); as list) {
            @for (item of list; track item.id) {
              <article class="card stack">
                <div class="row between"><h2>{{ item.title }}</h2><button class="icon-btn" [attr.aria-label]="'Delete ' + item.title" (click)="remove(item)"><app-icon name="trash" /></button></div>
                <p class="text">{{ item.body }}</p>
                <small class="muted">{{ names[item.audience] }}, {{ item.createdAt | date: 'd MMM y, HH:mm' }}</small>
              </article>
            } @empty { <app-empty icon="megaphone" title="Nothing announced yet" text="Share news, price advice or planned downtime." /> }
          } @else { <app-loading [error]="items.error()" (retry)="items.load()" /> }
        </div>
        <form class="card stack" [formGroup]="form" (ngSubmit)="publish()">
          <h2>New announcement</h2>
          <label class="field"><span>Title</span><input formControlName="title" maxlength="150" /><app-field-error [control]="form.controls.title" text="Add a title" /></label>
          <label class="field"><span>Message</span><textarea formControlName="body" rows="5" maxlength="4000"></textarea><app-field-error [control]="form.controls.body" text="Write a message" /></label>
          <label class="field"><span>Who sees it</span><select formControlName="audience"><option value="all">Everyone</option><option value="farmer">Farmers</option><option value="buyer">Buyers</option></select></label>
          <button class="btn wide" [disabled]="busy()"><app-icon name="megaphone" />Publish</button>
        </form>
      </div>
    </div>`,
  styles: '.text { white-space: pre-line; overflow-wrap: anywhere; }',
})
export class AdminAnnouncements {
  private api = inject(Api);
  private dialogs = inject(Dialogs);
  private toasts = inject(Toasts);
  protected names = { all: 'Everyone', farmer: 'Farmers', buyer: 'Buyers' };
  protected items = new Loader(this.api.announcements);
  protected busy = signal(false);
  protected form = inject(NonNullableFormBuilder).group({
    title: ['', Validators.required],
    body: ['', Validators.required],
    audience: 'all' as Announcement['audience'],
  });

  protected publish(): void {
    if (this.form.invalid) return this.form.markAllAsTouched();
    this.busy.set(true);
    this.api.announce(this.form.getRawValue()).subscribe({
      next: (item) => {
        this.busy.set(false);
        this.form.reset();
        this.items.update((list) => [item, ...list]);
        this.toasts.show('Announcement published');
      },
      error: (err) => {
        this.busy.set(false);
        this.toasts.error(err);
      },
    });
  }

  protected async remove(item: Announcement): Promise<void> {
    if (!(await this.dialogs.open({ title: 'Delete this announcement?', text: item.title, action: 'Delete', danger: true }))) return;
    this.api.deleteAnnouncement(item.id).subscribe({
      next: () => this.items.update((list) => list.filter((a) => a.id !== item.id)),
      error: this.toasts.error,
    });
  }
}
