import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { signInAs } from '../testing';
import { API_URL } from './api';
import { Buying } from './buying';

const yam = { id: 'p1', name: 'Yam', quantity: 5 };

describe('Buying', () => {
  /** A fresh page load, with whatever the browser has kept. */
  const visit = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    return { buying: TestBed.inject(Buying), server: TestBed.inject(HttpTestingController), go: spyOn(TestBed.inject(Router), 'navigate') };
  };
  const forget = () => {
    localStorage.clear();
    sessionStorage.clear();
  };
  beforeEach(forget);
  afterEach(forget);

  it('sends a visitor to sign in, then puts what they picked in their cart, once', () => {
    const visitor = visit();
    visitor.buying.add(yam, 2);
    expect(visitor.go).toHaveBeenCalledOnceWith(['/sign-in'], { queryParams: { next: '/market/p1' } });
    visitor.server.expectNone(`${API_URL}/cart/p1`);

    signInAs('buyer');
    const buyer = visit();
    buyer.buying.resume();
    expect(buyer.server.expectOne(`${API_URL}/cart/p1`).request.body).toEqual({ quantity: 2 });
    buyer.buying.resume();
    buyer.server.expectNone(`${API_URL}/cart/p1`);
  });

  it('never adds more than is left', () => {
    signInAs('buyer');
    const { buying, server } = visit();
    buying.add(yam, 9);
    expect(server.expectOne(`${API_URL}/cart/p1`).request.body).toEqual({ quantity: 5 });
  });

  it("doesn't let a farmer buy", () => {
    signInAs('farmer');
    const { buying, server, go } = visit();
    buying.add(yam, 1);
    server.expectNone(`${API_URL}/cart/p1`);
    expect(go).not.toHaveBeenCalled();
  });
});
