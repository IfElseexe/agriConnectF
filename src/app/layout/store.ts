import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../core/auth';
import { Buying } from '../core/buying';
import { Cart } from '../core/cart';
import { homeOf } from '../core/guards';
import { Inbox } from '../core/inbox';
import { poll } from '../core/poll';
import { Theme } from '../core/theme';
import { Icon, IconName } from '../ui/icon';

interface Tab { path: string; label: string; icon: IconName; badge?: 'cart' | 'messages' }

const SHOP: Tab = { path: '/', label: 'Shop', icon: 'home' };
const CART: Tab = { path: '/buyer/cart', label: 'Cart', icon: 'cart', badge: 'cart' };
const BUYER: Tab[] = [
  { path: '/buyer/orders', label: 'Orders', icon: 'receipt' },
  { path: '/buyer/messages', label: 'Messages', icon: 'chat', badge: 'messages' },
  CART,
  { path: '/buyer/account', label: 'Account', icon: 'user' },
];

/** Around the shop, for visitors and buyers: a bar on top, and tabs at the bottom on phones. */
@Component({
  selector: 'app-store',
  imports: [FormsModule, RouterLink, RouterLinkActive, RouterOutlet, Icon],
  template: `
    <header>
      <a class="brand" routerLink="/"><app-icon name="leaf" />AgriConnect</a>
      <form role="search" (ngSubmit)="find()">
        <input type="search" name="search" placeholder="Search crops or farmers" aria-label="Search crops or farmers" maxlength="100" enterkeyhint="search" [(ngModel)]="text" />
        <button aria-label="Search"><app-icon name="search" /></button>
      </form>
      <nav aria-label="Main">
        @if (buyer()) {
          @for (tab of links; track tab.path) {
            <a class="wide" [routerLink]="tab.path" routerLinkActive="on" ariaCurrentWhenActive="page"><app-icon [name]="tab.icon" />@if (count(tab); as n) { <b>{{ n }}</b> }<span>{{ tab.label }}</span></a>
          }
        } @else if (auth.user(); as user) {
          <a class="btn sun" [routerLink]="home(user.role)">{{ user.role === 'farmer' ? 'My farm' : 'Admin' }}</a>
        } @else {
          <a class="wide" routerLink="/sign-up" [queryParams]="{ as: 'farmer' }"><app-icon name="tractor" /><span>Sell</span></a>
          <a class="wide" routerLink="/buyer/cart"><app-icon name="cart" /><span>Cart</span></a>
          <a class="btn clear" routerLink="/sign-in">Sign in</a>
          <a class="btn sun wide" routerLink="/sign-up">Join free</a>
        }
        <button class="icon-btn" [attr.aria-label]="theme.dark() ? 'Use light colours' : 'Use dark colours'" (click)="theme.toggle()"><app-icon [name]="theme.dark() ? 'sun' : 'moon'" /></button>
      </nav>
    </header>

    <main><router-outlet /></main>
    <footer><span class="brand"><app-icon name="leaf" />AgriConnect</span><p>Connecting farmers and buyers across Nigeria.</p></footer>

    <nav class="tabs" aria-label="Sections">
      @for (tab of tabs(); track tab.path) {
        <a [routerLink]="tab.path" routerLinkActive="on" ariaCurrentWhenActive="page" [routerLinkActiveOptions]="{ exact: tab.path === '/' }"><app-icon [name]="tab.icon" />@if (count(tab); as n) { <b>{{ n }}</b> }<span>{{ tab.label }}</span></a>
      }
    </nav>`,
  styleUrl: './store.scss',
})
export class Store {
  private router = inject(Router);
  private cart = inject(Cart);
  private inbox = inject(Inbox);
  protected auth = inject(Auth);
  protected theme = inject(Theme);
  protected home = homeOf;
  protected links = BUYER;

  /** The search in the address, shown in the box. */
  search = input<string>();
  protected text = linkedSignal(() => this.search() ?? '');

  protected buyer = computed(() => this.auth.user()?.role === 'buyer');
  protected tabs = computed<Tab[]>(() => {
    const user = this.auth.user();
    if (user?.role === 'buyer') return [SHOP, ...BUYER];
    const browse: Tab[] = [SHOP, { path: '/market', label: 'Browse', icon: 'basket' }];
    return user
      ? [...browse, { path: homeOf(user.role), label: user.role === 'farmer' ? 'My farm' : 'Admin', icon: 'user' }]
      : [...browse, CART, { path: '/sign-in', label: 'Sign in', icon: 'user' }];
  });

  constructor() {
    const buying = inject(Buying);
    this.cart.items.set([]); // never show the previous person's
    this.inbox.chats.set([]);
    if (this.buyer()) {
      poll(15_000, this.inbox.load).pipe(takeUntilDestroyed()).subscribe();
      this.cart.load().subscribe({ next: () => buying.resume(), error: () => {} });
    }
  }

  protected find(): void {
    this.router.navigate(['/market'], { queryParams: { search: this.text().trim() || null } });
  }

  protected count(tab: Tab): number {
    if (tab.badge === 'cart') return this.cart.items().length;
    return tab.badge === 'messages' ? this.inbox.unread() : 0;
  }
}
