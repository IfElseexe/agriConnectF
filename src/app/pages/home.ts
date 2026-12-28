import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { Auth } from '../core/auth';
import { Product } from '../core/models';
import { CategoryTiles } from '../ui/category-tiles';
import { Icon } from '../ui/icon';
import { ProductCard } from '../ui/product-card';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CategoryTiles, Icon, ProductCard],
  template: `
    <div class="top">
      <header>
        <a class="brand" routerLink="/"><app-icon name="leaf" />AgriConnect</a>
        @if (auth.user(); as user) {
          <a class="btn sun" [routerLink]="['/', user.role]">Go to my account</a>
        } @else {
          <nav class="row"><a class="btn clear" routerLink="/sign-in">Sign in</a><a class="btn sun" routerLink="/sign-up">Join free</a></nav>
        }
      </header>

      <section class="hero">
        <div>
          <h1>Fresh from the farm, without the middlemen</h1>
          <p>Buy straight from farmers across Nigeria, agree the details in chat, and pay when it arrives.</p>
          @if (!auth.user()) {
            <div class="row">
              <a class="btn sun" routerLink="/sign-up" [queryParams]="{ as: 'buyer' }"><app-icon name="basket" />Buy produce</a>
              <a class="btn clear" routerLink="/sign-up" [queryParams]="{ as: 'farmer' }"><app-icon name="tractor" />Sell my harvest</a>
            </div>
          }
        </div>
        <img src="photos/hero.webp" alt="A trader sorting fresh peppers and tomatoes at a Nigerian market" fetchpriority="high" />
      </section>
    </div>

    <section class="band">
      <h2>Shop by category</h2>
      <app-category-tiles />
    </section>

    @if (products().length) {
      <section class="band tinted">
        <h2>On sale now</h2>
        <div class="grid">
          @for (product of products(); track product.id) { <app-product-card [product]="product" [link]="['/buyer/market', product.id]" /> }
        </div>
      </section>
    }

    <section class="band story">
      <img src="photos/buying.webp" alt="A seller cutting fresh watermelon at the roadside" loading="lazy" />
      <div>
        <h2>If you're buying</h2>
        <ol>
          <li>Search by crop, category or state.</li>
          <li>Ask the farmer anything before you order.</li>
          <li>Order from several farmers in one checkout.</li>
          <li>Pay on delivery. If something is wrong, report it and we step in.</li>
        </ol>
        <a class="btn" routerLink="/sign-up" [queryParams]="{ as: 'buyer' }">Start buying</a>
      </div>
    </section>
    <section class="band story flip">
      <img src="photos/growing.webp" alt="A farmer smiling as she plants seedlings" loading="lazy" />
      <div>
        <h2>If you're farming</h2>
        <ol>
          <li>List your harvest with a photo, price and quantity.</li>
          <li>We check it, then it goes live to buyers.</li>
          <li>Accept orders and mark them shipped.</li>
          <li>See going rates and what you earn each month.</li>
        </ol>
        <a class="btn" routerLink="/sign-up" [queryParams]="{ as: 'farmer' }">Start selling</a>
      </div>
    </section>

    <footer class="band"><span class="brand"><app-icon name="leaf" />AgriConnect</span><p>Connecting farmers and buyers across Nigeria.</p></footer>`,
  styleUrl: './home.scss',
})
export class Home {
  protected auth = inject(Auth);
  private latest = signal<Product[]>([]);
  protected products = computed(() => this.latest().filter((p) => p.quantity > 0).slice(0, 8));

  constructor() {
    // The page stands on its own if this fails
    inject(Api).market().subscribe({ next: (products) => this.latest.set(products), error: () => {} });
  }
}
