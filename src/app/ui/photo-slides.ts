import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Icon } from './icon';

const SLIDES = [
  { photo: 'photos/slide-1.webp', title: 'Meet the person who grew it', text: 'Buy straight from farmers and market sellers near you.' },
  { photo: 'photos/slide-2.webp', title: 'Choose what you want', text: 'Compare harvests and prices from farms in every state.' },
  { photo: 'photos/slide-3.webp', title: 'Pay when it reaches you', text: 'Agree the details in chat, then pay on delivery.' },
];

/** Buyers and sellers at work, beside the sign-in and sign-up forms. */
@Component({
  selector: 'app-photo-slides',
  imports: [Icon],
  template: `
    @for (slide of slides; track slide.photo) {
      <figure [class.on]="$index === current()" [attr.aria-hidden]="$index !== current()">
        <img [src]="slide.photo" alt="" [attr.fetchpriority]="$first ? 'high' : 'low'" />
        <figcaption><strong>{{ slide.title }}</strong><span>{{ slide.text }}</span></figcaption>
      </figure>
    }
    <div class="controls">
      @for (slide of slides; track slide.photo) {
        <button type="button" class="dot" [class.on]="$index === current()" [attr.aria-label]="'Photo ' + ($index + 1)" [attr.aria-current]="$index === current() || null" (click)="show($index)"><i></i></button>
      }
      <button type="button" class="play" [attr.aria-label]="playing() ? 'Pause slideshow' : 'Play slideshow'" (click)="playing.set(!playing())"><app-icon [name]="playing() ? 'pause' : 'play'" /></button>
    </div>`,
  styleUrl: './photo-slides.scss',
})
export class PhotoSlides {
  protected slides = SLIDES;
  protected current = signal(0);
  protected playing = signal(!matchMedia('(prefers-reduced-motion: reduce)').matches);

  constructor() {
    const timer = setInterval(() => this.playing() && this.current.update((i) => (i + 1) % SLIDES.length), 5500);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** Picking a photo keeps it there. */
  protected show(index: number): void {
    this.current.set(index);
    this.playing.set(false);
  }
}
