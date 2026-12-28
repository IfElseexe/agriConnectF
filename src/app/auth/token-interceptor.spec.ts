import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { API_URL } from '../shared/backend';
import { TokenInterceptor } from './token-interceptor';

describe('TokenInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let navigate: jasmine.Spy;

  beforeEach(() => {
    localStorage.setItem('token', 'abc');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([TokenInterceptor])), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigate');
  });

  afterEach(() => localStorage.clear());

  it('sends the token to our API', () => {
    http.get(`${API_URL}/users`).subscribe();
    expect(backend.expectOne(`${API_URL}/users`).request.headers.get('Authorization')).toBe('Bearer abc');
  });

  it('does not send the token anywhere else', () => {
    http.get('https://example.com/x').subscribe();
    expect(backend.expectOne('https://example.com/x').request.headers.has('Authorization')).toBeFalse();
  });

  it('signs the user out when the token has expired', () => {
    http.get(`${API_URL}/users`).subscribe({ error: () => {} });
    backend.expectOne(`${API_URL}/users`).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(localStorage.getItem('token')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/sign-in']);
  });
});
