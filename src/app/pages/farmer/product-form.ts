import { Component, OnDestroy, OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Api, errorMessage } from '../../core/api';
import { Auth } from '../../core/auth';
import { Product } from '../../core/models';
import { photoUrl, shrinkPhoto } from '../../core/photo';
import { FieldError } from '../../ui/fields';
import { Icon } from '../../ui/icon';
import { Loading } from '../../ui/state';
import { Toasts } from '../../ui/toasts';

const MISSING = 'Some details are missing. Check the fields marked in red.';

/** Lists a new product, or edits one when the address has an id. */
@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink, FieldError, Icon, Loading],
  template: `
    <div class="page">
      <a class="row" routerLink="/farmer/products"><app-icon name="back" />My products</a>
      <h1>{{ id() ? 'Edit product' : 'List a product' }}</h1>
      @if (ready()) {
        <form class="split" [formGroup]="form" (ngSubmit)="save()">
          <div class="stack">
            <section class="card fields">
              <label class="field full"><span>Product name</span><input formControlName="name" maxlength="120" placeholder="Fresh tomatoes" /><app-field-error [control]="form.controls.name" text="Give it a name" /></label>
              <label class="field"><span>Category</span>
                <select formControlName="category"><option value="" disabled>Choose one</option>@for (c of options()?.categories; track c) { <option [value]="c">{{ c }}</option> }</select>
                <app-field-error [control]="form.controls.category" text="Choose a category" />
              </label>
              <label class="field"><span>Variety (optional)</span><input formControlName="variety" maxlength="120" placeholder="Roma" /></label>
              <label class="field full"><span>Description (optional)</span><textarea formControlName="description" rows="4" maxlength="2000" placeholder="Size, taste, how it was grown, how it is packed"></textarea></label>
            </section>
            <section class="card fields">
              <label class="field"><span>Quantity you have</span><input type="number" min="0" step="any" formControlName="quantity" /><app-field-error [control]="form.controls.quantity" text="Enter how much you have" /></label>
              <label class="field"><span>Sold by</span>
                <select formControlName="unit"><option value="" disabled>Choose a unit</option>@for (u of options()?.units; track u) { <option [value]="u">{{ u }}</option> }</select>
                <app-field-error [control]="form.controls.unit" text="Choose a unit" />
              </label>
              <label class="field"><span>Price per unit (₦)</span><input type="number" min="0" step="any" formControlName="price" /><app-field-error [control]="form.controls.price" text="Enter a price above 0" /></label>
              <label class="field"><span>State</span>
                <select formControlName="location"><option value="">Not set</option>@for (s of options()?.states; track s) { <option [value]="s">{{ s }}</option> }</select>
              </label>
              <label class="field"><span>Harvest from (optional)</span><input type="date" formControlName="harvestStart" /></label>
              <label class="field"><span>Harvest until (optional)</span><input type="date" formControlName="harvestEnd" /></label>
              <label class="field full"><span>Storage (optional)</span><input formControlName="storage" maxlength="200" placeholder="Keep cool and dry" /></label>
            </section>
            <section class="card stack">
              <h2>Certifications</h2>
              <div class="chips">
                @for (c of options()?.certifications; track c) {
                  <label class="chip"><input type="checkbox" [checked]="certified().includes(c)" (change)="toggle(c)" />{{ c }}</label>
                }
              </div>
            </section>
          </div>

          <aside class="card stack">
            <h2>Photo</h2>
            <img [src]="preview()" alt="" />
            <label class="btn quiet">{{ hasPhoto() ? 'Change photo' : 'Add a photo' }}<input class="hidden" type="file" accept="image/*" (change)="pick($event)" /></label>
            <p class="muted">{{ id() ? 'Price, stock and dates change at once. Other changes, including the photo, go back for approval.' : 'We check new products before buyers see them.' }}</p>
            @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
            <button class="btn wide" [disabled]="busy()">{{ busy() ? 'Saving...' : id() ? 'Save changes' : 'Send for approval' }}</button>
          </aside>
        </form>
      } @else { <app-loading [error]="error()" (retry)="load()" /> }
    </div>`,
  styles: `
    img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 10px; background: var(--sunk); }
    .hidden { position: absolute; opacity: 0; width: 1px; height: 1px; }
    label.btn { position: relative; cursor: pointer; }
    label.btn:focus-within { outline: 3px solid var(--leaf); outline-offset: 2px; }
  `,
})
export class ProductForm implements OnInit, OnDestroy {
  private api = inject(Api);
  private router = inject(Router);
  private toasts = inject(Toasts);

  id = input<string>();
  protected options = toSignal(this.api.options.pipe(catchError(() => of(null))));
  protected ready = signal(false);
  protected busy = signal(false);
  protected error = signal('');
  protected certified = signal<string[]>([]);
  protected preview = signal(photoUrl(null));
  protected hasPhoto = signal(false);
  private photo: Blob | null = null;

  protected form = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    category: ['', Validators.required],
    variety: '',
    description: '',
    quantity: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    unit: ['', Validators.required],
    price: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    location: inject(Auth).user()?.state ?? '',
    harvestStart: '',
    harvestEnd: '',
    storage: '',
  });

  constructor() {
    this.form.statusChanges.pipe(takeUntilDestroyed()).subscribe((status) => {
      if (status === 'VALID' && this.error() === MISSING) this.error.set('');
    });
  }

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.releasePreview();
  }

  protected load(): void {
    if (!this.id()) return this.ready.set(true);
    this.error.set('');
    this.api.myProducts().subscribe({
      next: (products) => {
        const product = products.find((p) => p.id === this.id());
        if (product) this.fill(product);
        else this.router.navigate(['/farmer/products']);
      },
      error: (err) => this.error.set(errorMessage(err)),
    });
  }

  private fill(product: Product): void {
    // Empty fields come as null, form fields want ''
    const values = Object.fromEntries(Object.keys(this.form.controls).map((key) => [key, product[key as keyof Product] ?? '']));
    this.form.patchValue(values);
    this.certified.set(product.certifications);
    this.preview.set(photoUrl(product.imageId));
    this.hasPhoto.set(!!product.imageId);
    this.ready.set(true);
  }

  protected toggle(name: string): void {
    this.certified.update((list) => (list.includes(name) ? list.filter((c) => c !== name) : [...list, name]));
  }

  protected async pick(event: Event): Promise<void> {
    const box = event.target as HTMLInputElement;
    const file = box.files?.[0];
    box.value = ''; // so picking the same file again still counts
    if (!file) return;
    try {
      this.photo = await shrinkPhoto(file);
      this.releasePreview();
      this.preview.set(URL.createObjectURL(this.photo));
      this.hasPhoto.set(true);
    } catch {
      this.toasts.show("That file couldn't be read as a photo. Try a JPG or PNG.", true);
    }
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set(MISSING);
      return;
    }
    const data = new FormData();
    for (const [key, value] of Object.entries(this.form.getRawValue())) data.append(key, String(value ?? ''));
    data.append('certifications', JSON.stringify(this.certified()));
    if (this.photo) data.append('image', this.photo, 'photo.jpg');

    this.busy.set(true);
    this.error.set('');
    this.api.saveProduct(data, this.id()).subscribe({
      next: (product) => {
        this.toasts.show(product.status === 'pending' ? `${product.name} was sent for approval` : `${product.name} was updated`);
        this.router.navigate(['/farmer/products']);
      },
      error: (err) => {
        this.busy.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }

  private releasePreview(): void {
    if (this.preview().startsWith('blob:')) URL.revokeObjectURL(this.preview());
  }
}
