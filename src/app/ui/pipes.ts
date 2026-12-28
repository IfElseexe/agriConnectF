import { Pipe, PipeTransform } from '@angular/core';
import { photoUrl } from '../core/photo';

const naira = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 });

/** 2500 → ₦2,500. With 'short', 1250000 → ₦1.3M. */
@Pipe({ name: 'naira' })
export class NairaPipe implements PipeTransform {
  transform = (amount: number, style?: 'short') => `₦${(style === 'short' && amount >= 100_000 ? compact : naira).format(amount)}`;
}

@Pipe({ name: 'photo' })
export class PhotoPipe implements PipeTransform {
  transform = photoUrl;
}

/** The unit for one: "bags" → "bag", so prices read "per bag". */
@Pipe({ name: 'one' })
export class OnePipe implements PipeTransform {
  transform = (unit: string) => (unit === 'bunches' ? 'bunch' : unit.replace(/s$/, ''));
}
