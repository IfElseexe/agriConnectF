import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Api } from './api';
import { Product } from './models';

/** A row of the shop. "See all" opens the market with the same products. */
export interface Shelf { key: string; title: string; has: (product: Product) => boolean }

const inCategories = (...categories: string[]) => (product: Product) => categories.includes(product.category);

export const SHELVES: Shelf[] = [
  { key: 'new', title: 'Just listed', has: () => true },
  { key: 'vegetables', title: 'Vegetables, herbs and spices', has: inCategories('Vegetables', 'Herbs & Spices') },
  { key: 'fruits', title: 'Fruits and nuts', has: inCategories('Fruits', 'Nuts & Seeds') },
  { key: 'under-10000', title: 'Under ₦10,000', has: (product) => product.price < 10_000 },
  { key: 'grains', title: 'Grains and beans', has: inCategories('Grains', 'Legumes') },
  { key: 'tubers', title: 'Yam, cassava and other tubers', has: inCategories('Tubers') },
  { key: 'animals', title: 'Meat, fish, eggs and milk', has: inCategories('Livestock', 'Poultry', 'Seafood', 'Dairy Products') },
  { key: 'more', title: 'Honey, flour, flowers and more', has: inCategories('Processed Goods', 'Flowers & Ornamentals', 'Others') },
];

/** Everything on sale, newest first. Kept, so coming back to the shop is instant while it refreshes. */
@Injectable({ providedIn: 'root' })
export class OnSale {
  private api = inject(Api);
  products = signal<Product[] | null>(null);

  load = (): Observable<Product[]> => this.api.market().pipe(tap((products) => this.products.set(products)));
}
