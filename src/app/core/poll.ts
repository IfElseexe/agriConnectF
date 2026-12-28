import { EMPTY, Observable, catchError, exhaustMap, filter, fromEvent, merge, timer } from 'rxjs';

/**
 * Repeats a request now, every `ms`, and when the tab is shown again. Pauses while the
 * tab is hidden, never overlaps, and skips a failed round instead of stopping.
 */
export const poll = <T>(ms: number, request: () => Observable<T>): Observable<T> =>
  merge(timer(0, ms), fromEvent(document, 'visibilitychange')).pipe(
    filter(() => !document.hidden),
    exhaustMap(() => request().pipe(catchError(() => EMPTY)))
  );
