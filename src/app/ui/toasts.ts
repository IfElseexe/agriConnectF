import { Component, Injectable, inject, signal } from '@angular/core';
import { errorMessage } from '../core/api';
import { Icon } from './icon';

interface Toast { id: number; text: string; bad: boolean }

/** Short messages in the corner of the screen. */
@Injectable({ providedIn: 'root' })
export class Toasts {
  list = signal<Toast[]>([]);
  private nextId = 0;

  show(text: string, bad = false): void {
    const id = this.nextId++;
    this.list.update((list) => [...list.slice(-2), { id, text, bad }]);
    setTimeout(() => this.dismiss(id), bad ? 7000 : 4000);
  }

  /** For use as a request's error handler. */
  error = (err: unknown) => this.show(errorMessage(err), true);

  dismiss(id: number): void {
    this.list.update((list) => list.filter((toast) => toast.id !== id));
  }
}

@Component({
  selector: 'app-toasts',
  imports: [Icon],
  template: `
    <div class="toasts" aria-live="polite">
      @for (toast of toasts.list(); track toast.id) {
        <div class="toast" [class.bad]="toast.bad">
          <app-icon [name]="toast.bad ? 'alert' : 'check'" />
          <span>{{ toast.text }}</span>
          <button class="icon-btn" aria-label="Dismiss" (click)="toasts.dismiss(toast.id)"><app-icon name="close" /></button>
        </div>
      }
    </div>`,
})
export class ToastOutlet {
  protected toasts = inject(Toasts);
}
