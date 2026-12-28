import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Auth } from '../core/auth';
import { Inbox } from '../core/inbox';
import { Role } from '../core/models';
import { poll } from '../core/poll';
import { Theme } from '../core/theme';
import { Icon, IconName } from '../ui/icon';

interface NavItem { path: string; label: string; icon: IconName }

const SHARED: NavItem[] = [
  { path: 'orders', label: 'Orders', icon: 'receipt' },
  { path: 'messages', label: 'Messages', icon: 'chat' },
];
const NAV: Record<Exclude<Role, 'buyer'>, NavItem[]> = {
  farmer: [
    { path: '', label: 'Home', icon: 'home' },
    { path: 'products', label: 'My products', icon: 'box' },
    ...SHARED,
    { path: 'prices', label: 'Market prices', icon: 'prices' },
  ],
  admin: [
    { path: '', label: 'Overview', icon: 'home' },
    { path: 'products', label: 'Products', icon: 'box' },
    { path: 'users', label: 'Users', icon: 'users' },
    ...SHARED,
    { path: 'announcements', label: 'Announcements', icon: 'megaphone' },
  ],
};

/** Navigation around the farmer and admin pages: a sidebar on wide screens, a drawer on phones. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  template: `
    <header class="top">
      <button class="icon-btn" aria-label="Menu" [attr.aria-expanded]="open()" (click)="open.set(!open())"><app-icon [name]="open() ? 'close' : 'menu'" /></button>
      <a class="brand" [routerLink]="base()"><app-icon name="leaf" />AgriConnect</a>
      <a class="icon-btn" [routerLink]="[base(), 'messages']" [attr.aria-label]="'Messages, ' + inbox.unread() + ' unread'"><app-icon name="chat" />@if (inbox.unread()) { <b>{{ inbox.unread() }}</b> }</a>
    </header>

    @if (open()) { <div class="veil" (click)="open.set(false)"></div> }

    <aside [class.open]="open()">
      <a class="brand" [routerLink]="base()"><app-icon name="leaf" />AgriConnect</a>
      <nav aria-label="Main">
        @for (item of nav(); track item.path) {
          <a [routerLink]="item.path ? [base(), item.path] : [base()]" routerLinkActive="on" ariaCurrentWhenActive="page" [routerLinkActiveOptions]="{ exact: !item.path }">
            <app-icon [name]="item.icon" /><span>{{ item.label }}</span>
            @if (count(item.path); as n) { <b>{{ n }}</b> }
          </a>
        }
      </nav>
      <div class="me">
        <a [routerLink]="[base(), 'account']" routerLinkActive="on">
          <i>{{ initial() }}</i><span><strong>{{ auth.user()?.username }}</strong><small>Account settings</small></span>
        </a>
        <div class="row">
          <button class="btn clear small" (click)="auth.signOut()"><app-icon name="sign-out" />Sign out</button>
          <button class="icon-btn" [attr.aria-label]="theme.dark() ? 'Use light colours' : 'Use dark colours'" (click)="theme.toggle()"><app-icon [name]="theme.dark() ? 'sun' : 'moon'" /></button>
        </div>
      </div>
    </aside>

    <main><router-outlet /></main>`,
  styleUrl: './shell.scss',
})
export class Shell {
  protected auth = inject(Auth);
  protected inbox = inject(Inbox);
  protected theme = inject(Theme);
  protected open = signal(false);

  protected role = computed(() => (this.auth.user()?.role === 'admin' ? 'admin' : 'farmer'));
  protected base = computed(() => `/${this.role()}`);
  protected nav = computed(() => NAV[this.role()]);
  protected initial = computed(() => this.auth.user()?.username.charAt(0).toUpperCase());

  constructor() {
    this.inbox.chats.set([]); // never show the previous person's
    poll(15_000, this.inbox.load).pipe(takeUntilDestroyed()).subscribe();

    inject(Router).events.pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed()).subscribe(() => this.open.set(false));
  }

  protected count(path: string): number {
    return path === 'messages' ? this.inbox.unread() : 0;
  }
}
