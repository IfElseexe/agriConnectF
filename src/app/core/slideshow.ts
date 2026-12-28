import { DestroyRef, computed, inject, signal } from '@angular/core';

/** Moves through `count` slides by itself. Starts paused for people who prefer less motion. */
export function slideshow(count: () => number, ms: number) {
  const index = signal(0);
  const playing = signal(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  const current = computed(() => (count() ? index() % count() : 0));
  const timer = setInterval(() => playing() && !document.hidden && index.set(current() + 1), ms);
  inject(DestroyRef).onDestroy(() => clearInterval(timer));

  return {
    current,
    playing: playing.asReadonly(),
    toggle: () => playing.update((on) => !on),
    /** Picking a slide keeps it there. */
    show: (i: number) => {
      index.set(i);
      playing.set(false);
    },
  };
}
