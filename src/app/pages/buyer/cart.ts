import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Cart, lineTotal } from '../../core/cart';
import { Loader } from '../../core/loader';
import { CartItem } from '../../core/models';
import { FieldError } from '../../ui/fields';
import { Icon } from '../../ui/icon';
import { NairaPipe, OnePipe, PhotoPipe } from '../../ui/pipes';
import { Empty, Loading } from '../../ui/state';
import { Stepper } from '../../ui/stepper';
import { Toasts } from '../../ui/toasts';

@Component({
  selector: 'app-cart',
  imports: [ReactiveFormsModule, RouterLink, FieldError, Icon, NairaPipe, OnePipe, PhotoPipe, Empty, Loading, Stepper],
  template: `
    <div class="page">
      <h1>Your cart</h1>
      @if (loaded.data(); as _) {
        @if (cart.items().length) {
          <div class="split">
            <div class="stack">
              @for (group of cart.byFarmer(); track group.farmer) {
                <section class="card stack">
                  <div class="row between"><h2>From {{ group.farmer }}</h2><strong>{{ group.total | naira }}</strong></div>
                  @for (item of group.items; track item.productId) {
                    <div class="line">
                      <img class="thumb" [src]="item.imageId | photo" alt="" />
                      <div class="name">
                        <a [routerLink]="['/buyer/market', item.productId]">{{ item.name }}</a>
                        <small class="muted">{{ item.price | naira }} per {{ item.unit | one }}</small>
                        @if (item.quantity > item.available) {
                          <small class="error">{{ item.available ? 'Only ' + item.available + ' ' + item.unit + ' left' : 'No longer available' }}</small>
                        }
                      </div>
                      @if (item.available) { <app-stepper [value]="item.quantity" [max]="item.available" [label]="'Quantity of ' + item.name" (valueChange)="change(item, $event)" /> }
                      <strong class="num">{{ lineTotal(item) | naira }}</strong>
                      <button class="icon-btn" [attr.aria-label]="'Remove ' + item.name" (click)="remove(item)"><app-icon name="trash" /></button>
                    </div>
                  }
                </section>
              }
            </div>

            <form class="card stack" [formGroup]="form" (ngSubmit)="checkout()">
              <h2>Delivery</h2>
              <label class="field"><span>Phone number</span><input type="tel" formControlName="phone" autocomplete="tel" maxlength="30" /><app-field-error [control]="form.controls.phone" text="The farmer needs a number to reach you" /></label>
              <label class="field"><span>State</span>
                <select formControlName="state"><option value="" disabled>Choose a state</option>@for (s of options()?.states; track s) { <option [value]="s">{{ s }}</option> }</select>
                <app-field-error [control]="form.controls.state" text="Choose a state" />
              </label>
              <label class="field"><span>Address</span><textarea formControlName="address" rows="2" autocomplete="street-address" maxlength="300"></textarea><app-field-error [control]="form.controls.address" text="Enter the delivery address" /></label>
              <label class="field"><span>Note for the farmer (optional)</span><textarea formControlName="note" rows="2" maxlength="500"></textarea></label>
              <div class="row between total"><span>Total</span><strong>{{ cart.total() | naira }}</strong></div>
              @if (cart.byFarmer().length > 1) { <p class="muted">You'll get {{ cart.byFarmer().length }} separate orders, one from each farmer.</p> }
              @if (cart.problems().length) { <p class="error">Fix the items marked in red to continue.</p> }
              <button class="btn wide" [disabled]="busy() || cart.problems().length">{{ busy() ? 'Placing order...' : 'Place order' }}</button>
              <p class="muted">You pay the farmer on delivery. Delivery costs are agreed with them.</p>
            </form>
          </div>
        } @else {
          <app-empty icon="cart" title="Your cart is empty" text="Find something fresh and it will wait for you here."><a class="btn" routerLink="/buyer/market">Browse the market</a></app-empty>
        }
      } @else { <app-loading [error]="loaded.error()" (retry)="loaded.load()" /> }
    </div>`,
  styles: `
    .line { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; padding-top: 1rem; border-top: 1px solid var(--line); }
    .name { flex: 1 1 110px; display: grid; min-width: 0; }
    .name a { color: inherit; font-weight: 650; text-decoration: none; }
    .num { min-width: 72px; margin-left: auto; }
    .total { padding-top: 1rem; border-top: 1px solid var(--line); }
    .total strong { font: 700 1.5rem var(--display); }
  `,
})
export class CartPage {
  private toasts = inject(Toasts);
  private router = inject(Router);
  private api = inject(Api);
  private user = inject(Auth).user();
  protected cart = inject(Cart);
  protected lineTotal = lineTotal;
  protected loaded = new Loader(this.cart.load);
  protected options = toSignal(this.api.options.pipe(catchError(() => of(null))));
  protected busy = signal(false);
  protected form = inject(NonNullableFormBuilder).group({
    phone: [this.user?.phone ?? '', Validators.required],
    state: [this.user?.state ?? '', Validators.required],
    address: [this.user?.address ?? '', Validators.required],
    note: '',
  });

  protected change(item: CartItem, quantity: number): void {
    // On failure, load again so the page shows what the server has
    this.cart.set(item.productId, quantity).subscribe({ error: (err) => this.recover(err) });
  }

  protected remove(item: CartItem): void {
    this.cart.remove(item.productId).subscribe({ error: this.toasts.error });
  }

  protected checkout(): void {
    if (this.form.invalid) return this.form.markAllAsTouched();
    this.busy.set(true);
    this.cart.checkout(this.form.getRawValue()).subscribe({
      next: (orders) => {
        this.toasts.show(orders.length > 1 ? `${orders.length} orders placed` : `Order #${orders[0].number} placed`);
        this.router.navigate(['/buyer/orders']);
      },
      error: (err) => {
        this.busy.set(false);
        this.recover(err);
      },
    });
  }

  private recover(err: unknown): void {
    this.toasts.error(err);
    this.loaded.load();
  }
}
