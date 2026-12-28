import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Session } from './api';
import { User } from './models';

function savedSession(): Session | null {
  try {
    const session = JSON.parse(localStorage.getItem('session') ?? 'null');
    return session?.token && session?.user?.role ? session : null;
  } catch {
    return null;
  }
}

/** Who is signed in. Kept in the browser so a refresh doesn't sign people out. */
@Injectable({ providedIn: 'root' })
export class Auth {
  private router = inject(Router);
  private session = signal<Session | null>(savedSession());

  user = computed(() => this.session()?.user ?? null);
  token = computed(() => this.session()?.token ?? null);

  start(session: Session): void {
    this.save(session);
  }

  updateUser(user: User): void {
    const session = this.session();
    if (session) this.save({ ...session, user });
  }

  signOut(): void {
    localStorage.removeItem('session');
    this.session.set(null);
    this.router.navigate(['/sign-in']);
  }

  private save(session: Session): void {
    localStorage.setItem('session', JSON.stringify(session));
    this.session.set(session);
  }
}
