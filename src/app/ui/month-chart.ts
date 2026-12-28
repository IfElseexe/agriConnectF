import { Component, computed, input } from '@angular/core';
import { Stats } from '../core/models';
import { NairaPipe } from './pipes';

/** Bars for the last six months. Hover or focus a bar for its exact value; the latest is labelled. */
@Component({
  selector: 'app-month-chart',
  imports: [NairaPipe],
  template: `
    <figure class="chart">
      <figcaption>{{ title() }}</figcaption>
      @if (empty()) {
        <p class="muted">{{ emptyText() }}</p>
      } @else {
        <div class="bars">
          @for (bar of bars(); track bar.key) {
            <div class="bar" tabindex="0" [attr.aria-label]="bar.full + ': ' + (bar.value | naira)" [class.latest]="$last">
              <span class="tip">{{ bar.value | naira: 'short' }}</span>
              <i [style.height.%]="bar.height"></i>
              <span class="label">{{ bar.label }}</span>
            </div>
          }
        </div>
      }
    </figure>`,
  styles: `
    .chart { margin: 0; display: flex; flex-direction: column; height: 100%; }
    figcaption { font-weight: 650; margin-bottom: 1rem; }
    .bars { flex: 1; display: flex; gap: 0.75rem; min-height: 200px; }
    .bar { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; border-radius: 8px; }
    .bar i { width: min(100%, 48px); min-height: 2px; background: var(--chart); border-radius: 4px 4px 0 0; }
    .bar:hover i, .bar:focus-visible i { background: var(--leaf-strong); }
    .label { width: 100%; text-align: center; padding-top: 0.4rem; border-top: 1px solid var(--line); color: var(--muted); font-size: 0.85rem; }
    .tip { font-size: 0.8rem; font-weight: 600; margin-bottom: 0.3rem; opacity: 0; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .bar:hover .tip, .bar:focus-visible .tip, .latest .tip { opacity: 1; }
  `,
})
export class MonthChart {
  title = input.required<string>();
  emptyText = input.required<string>();
  months = input.required<Stats['months']>();

  protected empty = computed(() => this.months().every((m) => m.value === 0));
  protected bars = computed(() => {
    const top = Math.max(...this.months().map((m) => m.value), 1);
    return this.months().map((m) => {
      const [year, month] = m.month.split('-').map(Number);
      const date = new Date(year, month - 1);
      return {
        key: m.month,
        value: m.value,
        height: (m.value / top) * 80, // leaves room for the labels
        label: date.toLocaleDateString('en', { month: 'short' }),
        full: date.toLocaleDateString('en', { month: 'long', year: 'numeric' }),
      };
    });
  });
}
