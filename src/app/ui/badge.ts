import { Component, computed, input } from '@angular/core';
import { OrderStatus, ProductStatus } from '../core/models';

type Status = OrderStatus | ProductStatus | 'active' | 'suspended' | 'sold-out';

const LABELS: Record<Status, [label: string, tone: string]> = {
  pending: ['Pending', 'wait'],
  approved: ['Live', 'good'],
  rejected: ['Rejected', 'bad'],
  flagged: ['Flagged', 'bad'],
  accepted: ['Accepted', 'info'],
  shipped: ['On the way', 'info'],
  delivered: ['Delivered', 'good'],
  cancelled: ['Cancelled', 'off'],
  active: ['Active', 'good'],
  suspended: ['Suspended', 'bad'],
  'sold-out': ['Sold out', 'off'],
};

@Component({
  selector: 'app-badge',
  template: '<span class="badge" [attr.data-tone]="view()[1]">{{ view()[0] }}</span>',
})
export class Badge {
  status = input.required<Status>();
  protected view = computed(() => LABELS[this.status()]);
}
