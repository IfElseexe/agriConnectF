import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { testProviders } from '../testing/test-providers';
import { AuthGuard } from './role-guard';

describe('AuthGuard', () => {
  let navigate: jasmine.Spy;

  const visit = (role: string) =>
    TestBed.runInInjectionContext(() =>
      AuthGuard({ data: { role } } as unknown as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: testProviders });
    navigate = spyOn(TestBed.inject(Router), 'navigate');
  });

  afterEach(() => localStorage.clear());

  it('sends visitors to sign in', () => {
    expect(visit('farmer')).toBeFalse();
    expect(navigate).toHaveBeenCalledWith(['/sign-in']);
  });

  it('lets a user into their own area only', () => {
    localStorage.setItem('token', 't');
    localStorage.setItem('user', JSON.stringify({ role: 'farmer' }));

    expect(visit('farmer')).toBeTrue();
    expect(visit('admin')).toBeFalse();
    expect(navigate).toHaveBeenCalledWith(['/unauthorized']);
  });
});
