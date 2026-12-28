import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Theme {
  dark = signal(document.documentElement.dataset['theme'] === 'dark');

  toggle(): void {
    this.dark.update((dark) => !dark);
    const theme = this.dark() ? 'dark' : 'light';
    document.documentElement.dataset['theme'] = theme;
    localStorage.setItem('theme', theme);
  }
}
