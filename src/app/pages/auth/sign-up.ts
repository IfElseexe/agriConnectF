import { Component, OnInit, inject, input, signal } from '@angular/core';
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
  selector: 'app-sign-up',
  imports: [ReactiveFormsModule, RouterLink, FieldError, Icon, PhotoSlides],
  template: `
    <app-photo-slides />
    <section>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <a class="brand" routerLink="/"><app-icon name="leaf" />AgriConnect</a>
        <div><h1>Create your account</h1><p class="muted">{{ waiting ? 'Join and ' + waiting.item.name + ' goes straight into your cart.' : 'Free for farmers and buyers.' }}</p></div>
        <fieldset class="roles">
          <legend>I want to</legend>
          <label><input type="radio" formControlName="role" value="buyer" /><app-icon name="basket" />Buy</label>
          <label><input type="radio" formControlName="role" value="farmer" /><app-icon name="tractor" />Sell</label>
        </fieldset>
        <label class="field"><span>{{ form.value.role === 'farmer' ? 'Farm or trading name' : 'Name' }}</span>
          <input formControlName="username" autocomplete="username" maxlength="40" />
          <app-field-error [control]="form.controls.username" text="Use at least 3 characters" />
        </label>
        <label class="field"><span>Email</span>
          <input type="email" formControlName="email" autocomplete="email" />
          <app-field-error [control]="form.controls.email" text="Enter a valid email address" />
        </label>
        <label class="field"><span>Password</span>
          <input type="password" formControlName="password" autocomplete="new-password" maxlength="72" />
          <app-field-error [control]="form.controls.password" text="Use at least 6 characters" />
        </label>
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <button class="btn wide" [disabled]="busy()">{{ busy() ? 'Creating account...' : 'Create account' }}</button>
        <p class="muted">Already a member? <a routerLink="/sign-in" [queryParams]="{ next: next() }">Sign in</a></p>
      </form>
    </section>`,
  styleUrl: './auth-page.scss',
})
export class SignUp implements OnInit {
  private api = inject(Api);
  private auth = inject(Auth);
  private router = inject(Router);

  /** Preselected side, from the shop's "Sell" links. */
  as = input<string>();
  /** Page the visitor was trying to open. */
  next = input<string>();
  protected waiting = inject(Buying).waiting();
  protected busy = signal(false);
  protected error = signal('');
  protected form = inject(NonNullableFormBuilder).group({
    role: 'buyer',
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  ngOnInit(): void {
    if (this.as() === 'farmer') this.form.controls.role.setValue('farmer');
  }

  protected submit(): void {
    if (this.form.invalid) return this.form.markAllAsTouched();
    this.busy.set(true);
    this.error.set('');
    this.api.signUp(this.form.getRawValue()).subscribe({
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
