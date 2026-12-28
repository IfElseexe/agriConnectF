import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from './api';
import { Cart } from './cart';
import { CartItem } from './models';

const item = (changes: Partial<CartItem>) =>
  ({ productId: 'p1', name: 'Tomatoes', price: 1200, unit: 'kg', quantity: 1, available: 10, imageId: null, farmerId: 'f1', farmerName: 'A', ...changes }) as CartItem;

describe('Cart', () => {
  let cart: Cart;
  let server: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    cart = TestBed.inject(Cart);
    server = TestBed.inject(HttpTestingController);
  });

  it('adds up lines, groups them by farmer and spots what is short', () => {
    cart.load().subscribe();
    server.expectOne(`${API_URL}/cart`).flush([
      item({ quantity: 2 }), item({ productId: 'p2', farmerId: 'f2', farmerName: 'B', price: 0.1, quantity: 3 }), item({ productId: 'p3', quantity: 11 }),
    ]);
    expect(cart.total()).toBe(2400 + 0.3 + 13200);
    expect(cart.byFarmer().map((g) => [g.farmer, g.items.length, g.total])).toEqual([['A', 2, 15600], ['B', 1, 0.3]]);
    expect(cart.problems().map((i) => i.productId)).toEqual(['p3']);
  });

  it('is emptied by a successful checkout and kept by a failed one', () => {
    cart.items.set([item({})]);
    const delivery = { phone: '1', state: 'Oyo', address: 'x', note: '' };
    cart.checkout(delivery).subscribe({ error: () => {} });
    server.expectOne(`${API_URL}/orders`).flush({ message: 'Sold out' }, { status: 409, statusText: 'Conflict' });
    expect(cart.items().length).toBe(1);
    cart.checkout(delivery).subscribe();
    server.expectOne(`${API_URL}/orders`).flush([]);
    expect(cart.items()).toEqual([]);
  });
});
