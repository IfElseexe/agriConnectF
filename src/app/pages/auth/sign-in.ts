import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api, errorMessage } from '../../core/api';
import { Auth } from '../../core/auth';
import { Buying } from '../../core/buying';
import { afterSignIn } from '../../core/guards';
import { FieldError } from '../../ui/fields';
import { Icon } from '../../ui/icon';
import { PhotoSlides } from '../../ui/photo-slides';

@Component({
  selector: 'app-sign-in',
  imports: [ReactiveFormsModule, RouterLink, FieldError, Icon, PhotoSlides],
  template: `
    <app-photo-slides />
    <section>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <a class="brand" routerLink="/"><app-icon name="leaf" />AgriConnect</a>
        <div><h1>Welcome back</h1><p class="muted">{{ waiting ? 'Sign in and ' + waiting.item.name + ' goes straight into your cart.' : 'Sign in to buy, sell and chat.' }}</p></div>
        <label class="field"><span>Email</span>
          <input type="email" formControlName="email" autocomplete="email" />
          <app-field-error [control]="form.controls.email" text="Enter your email address" />
        </label>
        <label class="field"><span>Password</span>
          <input type="password" formControlName="password" autocomplete="current-password" />
          <app-field-error [control]="form.controls.password" text="Enter your password" />
        </label>
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <button class="btn wide" [disabled]="busy()">{{ busy() ? 'Signing in...' : 'Sign in' }}</button>
        <p class="muted">New here? <a routerLink="/sign-up" [queryParams]="{ next: next() }">Create an account</a></p>
      </form>
    </section>`,
  styleUrl: './auth-page.scss',
})
export class SignIn {
  private api = inject(Api);
  private auth = inject(Auth);
  private router = inject(Router);

  /** Page the visitor was trying to open. */
  next = input<string>();
  protected waiting = inject(Buying).waiting();
  protected busy = signal(false);
  protected error = signal('');
  protected form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected submit(): void {
    if (this.form.invalid) return this.form.markAllAsTouched();
    const { email, password } = this.form.getRawValue();
    this.busy.set(true);
    this.error.set('');
    this.api.logIn(email, password).subscribe({
      next: (session) => {
        this.auth.start(session);
        this.router.navigateByUrl(afterSignIn(session.user.role, this.next()));
      },
      error: (err) => {
        this.busy.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
