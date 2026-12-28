import { Component, input, model } from '@angular/core';
import { Icon } from './icon';

/** Quantity picker: buttons for whole steps, typing for anything in between. */
@Component({
  selector: 'app-stepper',
  imports: [Icon],
  template: `
    <span class="stepper">
      <button type="button" class="icon-btn" aria-label="Less" [disabled]="value() <= 1" (click)="set(value() - 1)"><app-icon name="minus" /></button>
      <input #box type="number" inputmode="decimal" min="0.01" step="any" [max]="max()" [value]="value()" [attr.aria-label]="label()" (change)="typed(box)" />
      <button type="button" class="icon-btn" aria-label="More" [disabled]="value() >= max()" (click)="set(value() + 1)"><app-icon name="add" /></button>
    </span>`,
})
export class Stepper {
  value = model.required<number>();
  max = input.required<number>();
  label = input('Quantity');

  protected set(value: number): void {
    this.value.set(Math.round(Math.min(value, this.max()) * 100) / 100);
  }

  protected typed(box: HTMLInputElement): void {
    if (box.valueAsNumber >= 0.01) this.set(box.valueAsNumber);
    box.valueAsNumber = this.value(); // show what was kept
  }
}
