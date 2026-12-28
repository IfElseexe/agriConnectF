import { Component, input } from '@angular/core';

/** Photo heading for the main pages. Buttons go inside. */
@Component({
  selector: 'app-banner',
  template: `
    <img [src]="'photos/' + photo() + '.webp'" alt="" />
    <div><h1>{{ title() }}</h1><p>{{ text() }}</p><ng-content /></div>`,
  styles: `
    :host { position: relative; display: grid; align-items: center; min-height: 230px; overflow: hidden; border-radius: 22px; background: #0f3a1f; color: #fff; }
    img { position: absolute; inset: 0 0 0 auto; width: 68%; height: 100%; object-fit: cover; object-position: 50% 35%; mask-image: linear-gradient(90deg, transparent, #000 45%); }
    div { position: relative; display: grid; justify-items: start; gap: 0.6rem; max-width: min(56%, 460px); padding: 1.75rem clamp(1.25rem, 3vw, 2.5rem); }
    h1 { font-size: clamp(1.7rem, 1.3rem + 1.6vw, 2.5rem); }
    p { color: #dcebd9; font-size: 1.05rem; margin-bottom: 0.4rem; }
    @media (max-width: 620px) {
      :host { align-items: end; min-height: 0; }
      img { position: static; width: 100%; height: 150px; mask-image: linear-gradient(#000 55%, transparent); }
      div { max-width: none; padding-top: 0.25rem; }
    }
  `,
})
export class Banner {
  title = input.required<string>();
  text = input.required<string>();
  photo = input.required<'buyer' | 'farmer' | 'admin'>();
}
