import { Component, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Api } from '../core/api';
import { categoryPhoto } from '../core/photo';

/** Every product category with its picture, leading to that part of the market. */
@Component({
  selector: 'app-category-tiles',
  imports: [RouterLink],
  template: `
    @if (selected() !== undefined) {
      <a class="all" routerLink="/buyer/market" [class.on]="!selected()" [attr.aria-current]="!selected() || null"><img src="photos/buyer.webp" alt="" /><span>All produce</span></a>
    }
    @for (category of options()?.categories; track category) {
      <a routerLink="/buyer/market" [queryParams]="{ category }" [class.on]="category === selected()" [attr.aria-current]="category === selected() || null">
        <img [src]="photo(category)" alt="" loading="lazy" /><span>{{ category }}</span>
      </a>
    }`,
  styles: `
    :host { display: grid; gap: 0.9rem; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
    a { position: relative; display: grid; align-items: end; aspect-ratio: 4 / 3; overflow: hidden; border-radius: 16px; background: #0f3a1f; color: #fff; text-decoration: none; }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: scale 0.35s; }
    a:hover img { scale: 1.07; }
    a::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(transparent 30%, rgb(8 28 15 / 85%)); }
    span { position: relative; z-index: 1; padding: 0.7rem 0.85rem; font-weight: 700; line-height: 1.2; }
    .on::after { box-shadow: inset 0 0 0 4px var(--sun); }
    :host(.strip) { display: flex; overflow-x: auto; padding: 4px 4px 0.75rem; margin: -4px; scroll-snap-type: x proximity; scrollbar-width: thin; }
    :host(.strip) a { flex: 0 0 132px; scroll-snap-align: start; }
    :host(.strip) span { font-size: 0.93rem; padding: 0.6rem 0.7rem; }
  `,
})
export class CategoryTiles {
  /** The category being shown, '' for all. Leave out where nothing is selected. */
  selected = input<string>();
  protected options = toSignal(inject(Api).options.pipe(catchError(() => of(null))));
  protected photo = categoryPhoto;
}
