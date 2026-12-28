import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { FieldError } from '../../ui/fields';
import { Icon } from '../../ui/icon';
import { Toasts } from '../../ui/toasts';

@Component({
  selector: 'app-account',
  imports: [ReactiveFormsModule, RouterLink, FieldError, Icon],
  template: `
    <div class="page narrow">
      <div class="page-head"><div><h1>Account</h1><p>{{ auth.user()?.email }}</p></div></div>
      <form class="card fields" [formGroup]="profile" (ngSubmit)="saveProfile()">
        <h2 class="full">Your details</h2>
        <label class="field"><span>Name</span><input formControlName="username" maxlength="40" autocomplete="username" /><app-field-error [control]="profile.controls.username" text="Use at least 3 characters" /></label>
        <label class="field"><span>Phone number</span><input type="tel" formControlName="phone" maxlength="30" autocomplete="tel" /></label>
        <label class="field"><span>State</span><select formControlName="state"><option value="">Not set</option>@for (s of options()?.states; track s) { <option [value]="s">{{ s }}</option> }</select></label>
        <label class="field full"><span>{{ auth.user()?.role === 'buyer' ? 'Delivery address' : 'Address' }}</span><textarea formControlName="address" rows="2" maxlength="300" autocomplete="street-address"></textarea></label>
        <div class="full"><button class="btn" [disabled]="busy()">Save details</button></div>
      </form>
      <form class="card fields" [formGroup]="password" (ngSubmit)="savePassword()">
        <h2 class="full">Change password</h2>
        <label class="field"><span>Current password</span><input type="password" formControlName="current" autocomplete="current-password" /><app-field-error [control]="password.controls.current" text="Enter your current password" /></label>
        <label class="field"><span>New password</span><input type="password" formControlName="next" maxlength="72" autocomplete="new-password" /><app-field-error [control]="password.controls.next" text="Use at least 6 characters" /></label>
        <div class="full"><button class="btn quiet" [disabled]="busy()">Change password</button></div>
      </form>
      <div class="row">
        @if (auth.user()?.role === 'buyer') { <a class="btn quiet" routerLink="/buyer/activity"><app-icon name="wallet" />Your spending</a> }
        <button class="btn quiet" (click)="auth.signOut()"><app-icon name="sign-out" />Sign out</button>
      </div>
    </div>`,
  styles: '.narrow { max-width: 760px; margin: 0; }',
})
export class Account {
  private api = inject(Api);
  private toasts = inject(Toasts);
  private fb = inject(NonNullableFormBuilder);
  protected auth = inject(Auth);
  protected options = toSignal(this.api.options.pipe(catchError(() => of(null))));
  protected busy = signal(false);

  private user = this.auth.user()!;
  protected profile = this.fb.group({
    username: [this.user.username, [Validators.required, Validators.minLength(3)]],
    phone: this.user.phone ?? '',
    state: this.user.state ?? '',
    address: this.user.address ?? '',
  });
  protected password = this.fb.group({
    current: ['', Validators.required],
    next: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected saveProfile(): void {
    if (this.profile.invalid) return this.profile.markAllAsTouched();
    this.busy.set(true);
    this.api.updateProfile(this.profile.getRawValue()).subscribe({
      next: (user) => {
        this.auth.updateUser(user);
        this.finish('Details saved');
      },
      error: (err) => this.fail(err),
    });
  }

  protected savePassword(): void {
    if (this.password.invalid) return this.password.markAllAsTouched();
    const { current, next } = this.password.getRawValue();
    this.busy.set(true);
    this.api.changePassword(current, next).subscribe({
      next: () => {
        this.password.reset();
        this.finish('Password changed');
      },
      error: (err) => this.fail(err),
    });
  }

  private finish(text: string): void {
    this.busy.set(false);
    this.toasts.show(text);
  }

  private fail(err: unknown): void {
    this.busy.set(false);
    this.toasts.error(err);
  }
}
