import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';
import { Role } from './models';

/** Lets in one role. Others go to their own area, visitors to sign in and then back here. */
export const only = (role: Role): CanActivateFn => (route, state) => {
  const user = inject(Auth).user();
  if (user?.role === role) return true;
  const router = inject(Router);
  return user ? router.createUrlTree(['/', user.role]) : router.createUrlTree(['/sign-in'], { queryParams: { next: state.url } });
};

/** Sign-in and sign-up are for visitors. */
export const visitorsOnly: CanActivateFn = () => {
  const user = inject(Auth).user();
  return user ? inject(Router).createUrlTree(['/', user.role]) : true;
};
