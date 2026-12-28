import { Component, ElementRef, Injectable, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Question {
  title: string;
  text: string;
  action: string;
  danger?: boolean;
  /** Label of a text box the user must fill in. */
  ask?: string;
}

/** Asks before something important. Resolves to the typed text (or true), or null if cancelled. */
@Injectable({ providedIn: 'root' })
export class Dialogs {
  question = signal<Question | null>(null);
  private resolve?: (answer: string | true | null) => void;

  open(question: Question): Promise<string | true | null> {
    this.answer(null); // only one at a time
    this.question.set(question);
    return new Promise((resolve) => (this.resolve = resolve));
  }

  answer(answer: string | true | null): void {
    this.question.set(null);
    this.resolve?.(answer);
    this.resolve = undefined;
  }
}

@Component({
  selector: 'app-dialogs',
  imports: [FormsModule],
  template: `
    <dialog #box class="dialog" aria-labelledby="dialog-title" (cancel)="$event.preventDefault(); dialogs.answer(null)">
      @if (dialogs.question(); as q) {
        <form (ngSubmit)="confirm()">
          <h2 id="dialog-title">{{ q.title }}</h2>
          <p>{{ q.text }}</p>
          @if (q.ask) {
            <label class="field">
              <span>{{ q.ask }}</span>
              <textarea name="answer" rows="4" maxlength="1000" [(ngModel)]="text" required></textarea>
            </label>
          }
          <div class="row end">
            <button type="button" class="btn quiet" (click)="dialogs.answer(null)">Cancel</button>
            <button type="submit" class="btn" [class.danger]="q.danger" [disabled]="q.ask && !text().trim()">{{ q.action }}</button>
          </div>
        </form>
      }
    </dialog>`,
})
export class DialogOutlet {
  protected dialogs = inject(Dialogs);
  protected text = signal('');
  private box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  constructor() {
    effect(() => {
      const box = this.box().nativeElement;
      if (this.dialogs.question()) {
        this.text.set('');
        if (!box.open) box.showModal();
      } else {
        box.close();
      }
    });
  }

  protected confirm(): void {
    const question = this.dialogs.question();
    if (question?.ask && !this.text().trim()) return;
    this.dialogs.answer(question?.ask ? this.text().trim() : true);
  }
}
