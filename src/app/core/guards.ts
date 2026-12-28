import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';
import { Role } from './models';

/** Where each role starts. Buyers start in the shop. */
export const homeOf = (role: Role): string => (role === 'buyer' ? '/' : `/${role}`);

/** Where to go after signing in: the page they were opening if their role can use it, or their start page. */
export const afterSignIn = (role: Role, next = ''): string => {
  const own = next.startsWith(`/${role}/`) || (role === 'buyer' && next.startsWith('/market/'));
  return own ? next : homeOf(role);
};

/** Lets in one role. Others go to their own area, visitors to sign in and then back here. */
export const only = (role: Role): CanActivateFn => (route, state) => {
  const user = inject(Auth).user();
  if (user?.role === role) return true;
  const router = inject(Router);
  return user ? router.parseUrl(homeOf(user.role)) : router.createUrlTree(['/sign-in'], { queryParams: { next: state.url } });
};

/** Sign-in and sign-up are for visitors. */
export const visitorsOnly: CanActivateFn = () => {
  const user = inject(Auth).user();
  return user ? inject(Router).parseUrl(homeOf(user.role)) : true;
};
