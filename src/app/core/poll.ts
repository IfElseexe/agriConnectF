import { EMPTY, Observable, catchError, defer, filter, fromEvent, merge, of, repeat, switchMap, take, timer } from 'rxjs';

const shown: Observable<unknown> = fromEvent(document, 'visibilitychange').pipe(filter(() => !document.hidden));

/**
 * Repeats a request now, then `ms` after each answer, and when the tab is shown again. Pauses
 * while the tab is hidden, never overlaps, and skips a failed round instead of stopping.
 * `ms` can be a function, to slow down when nothing is happening.
 */
export const poll = <T>(ms: number | (() => number), request: () => Observable<T>): Observable<T> =>
  (document.hidden ? shown.pipe(take(1)) : of<unknown>(null)).pipe(
    switchMap(() =>
      defer(() => request().pipe(catchError(() => EMPTY))).pipe(
        repeat({ delay: () => merge(timer(typeof ms === 'number' ? ms : ms()), shown).pipe(filter(() => !document.hidden), take(1)) })
      )
    )
  );
