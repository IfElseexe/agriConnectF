import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { signInAs, user } from '../testing';
import { API_URL } from './api';
import { Auth } from './auth';
import { authInterceptor } from './auth.interceptor';
import { afterSignIn, only, visitorsOnly } from './guards';

describe('Session', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
  });
  afterEach(() => localStorage.clear());

  const visit = (guard: typeof visitorsOnly, url = '/x') => {
    const result = TestBed.runInInjectionContext(() => guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));
    return result instanceof UrlTree ? result.toString() : result;
  };

  it('lets each role into its own area only', () => {
    signInAs('buyer');
    expect(visit(only('buyer'))).toBe(true);
    expect(visit(only('admin'))).toBe('/');
    expect(visit(visitorsOnly)).toBe('/');
  });

  it('sends visitors to sign in, then back to where they were going', () => {
    expect(visit(only('farmer'), '/farmer/orders')).toBe('/sign-in?next=%2Ffarmer%2Forders');
    expect(visit(visitorsOnly)).toBe(true);
  });

  it('returns people to where they were, if it is theirs', () => {
    expect(afterSignIn('buyer', '/market/p1')).toBe('/market/p1');
    expect(afterSignIn('buyer', '/buyer/cart')).toBe('/buyer/cart');
    expect(afterSignIn('buyer', '/admin/users')).toBe('/');
    expect(afterSignIn('farmer', '/market/p1')).toBe('/farmer');
    expect(afterSignIn('buyer', 'https://other.example/buyer/')).toBe('/');
  });

  it('ignores a damaged saved session', () => {
    localStorage.setItem('session', '{oops');
    expect(TestBed.inject(Auth).user()).toBeNull();
  });

  it('sends the token to our API and nowhere else', () => {
    signInAs('buyer');
    const http = TestBed.inject(HttpClient);
    const server = TestBed.inject(HttpTestingController);
    http.get(`${API_URL}/orders`).subscribe();
    http.get('https://other.example/api').subscribe();
    expect(server.expectOne(`${API_URL}/orders`).request.headers.get('Authorization')).toBe('Bearer token-1');
    expect(server.expectOne('https://other.example/api').request.headers.has('Authorization')).toBeFalse();
  });

  it('signs out when the session stops working, but not for a late answer to an old one', () => {
    signInAs('buyer');
    const auth = TestBed.inject(Auth);
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    const http = TestBed.inject(HttpClient);
    const server = TestBed.inject(HttpTestingController);
    const fail = () => server.expectOne(`${API_URL}/orders`).flush({}, { status: 401, statusText: 'No' });

    http.get(`${API_URL}/orders`).subscribe({ error: () => {} });
    auth.start({ token: 'token-2', user: user('farmer') });
    fail();
    expect(auth.user()?.role).toBe('farmer');

    http.get(`${API_URL}/orders`).subscribe({ error: () => {} });
    fail();
    expect(auth.user()).toBeNull();
    expect(localStorage.getItem('session')).toBeNull();
    expect(navigate).toHaveBeenCalledOnceWith(['/sign-in']);
  });
});
