import { Signal, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { errorMessage } from './api';

/** Data a page needs, with its loading and error state. Starts loading at once. */
export class Loader<T> {
  private value = signal<T | null>(null);
  data: Signal<T | null> = this.value.asReadonly();
  error = signal('');

  constructor(private request: () => Observable<T>) {
    this.load();
  }

  load = (): void => {
    this.error.set('');
    this.request().subscribe({ next: (data) => this.value.set(data), error: (err) => this.error.set(errorMessage(err)) });
  };

  update(change: (data: T) => T): void {
    this.value.update((data) => (data === null ? data : change(data)));
  }
}
