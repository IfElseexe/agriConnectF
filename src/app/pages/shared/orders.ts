import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Loader } from '../../core/loader';
import { Order, OrderStatus, Role } from '../../core/models';
import { Badge } from '../../ui/badge';
import { Dialogs } from '../../ui/dialogs';
import { Icon } from '../../ui/icon';
import { NairaPipe, PhotoPipe } from '../../ui/pipes';
import { Empty, Loading } from '../../ui/state';
import { Toasts } from '../../ui/toasts';

const FILTERS = {
  all: { label: 'All', test: () => true },
  pending: { label: 'New', test: (o: Order) => o.status === 'pending' },
  active: { label: 'In progress', test: (o: Order) => ['pending', 'accepted', 'shipped'].includes(o.status) },
  delivered: { label: 'Delivered', test: (o: Order) => o.status === 'delivered' },
  cancelled: { label: 'Cancelled', test: (o: Order) => o.status === 'cancelled' },
  problems: { label: 'Problems', test: (o: Order) => !!o.dispute && !o.dispute.resolvedAt },
};
type Filter = keyof typeof FILTERS;

interface Step { to: OrderStatus; label: string; confirm?: { title: string; text: string } }

const cancel = (label: string, text: string): Step => ({ to: 'cancelled', label, confirm: { title: `${label}?`, text } });

/** What each person can do with an order next. The server enforces the same rules. */
export const NEXT_STEPS: Record<Role, Partial<Record<OrderStatus, Step[]>>> = {
  farmer: {
    pending: [{ to: 'accepted', label: 'Accept order' }, cancel('Decline order', 'The buyer is told and the goods go back into your stock.')],
    accepted: [{ to: 'shipped', label: 'Mark as shipped' }, cancel('Cancel order', 'The buyer is told and the goods go back into your stock.')],
  },
  buyer: {
    pending: [cancel('Cancel order', "The farmer hasn't accepted it yet, so this is free.")],
    shipped: [{ to: 'delivered', label: 'I have received it', confirm: { title: 'Confirm delivery?', text: 'Only confirm once you have the goods and have paid the farmer.' } }],
  },
  admin: {
    pending: [cancel('Cancel order', 'Both sides see it as cancelled and the goods go back into stock.')],
    accepted: [cancel('Cancel order', 'Both sides see it as cancelled and the goods go back into stock.')],
    shipped: [
      { to: 'delivered', label: 'Mark as delivered', confirm: { title: 'Mark as delivered?', text: "Use this when the buyer has the goods but didn't confirm." } },
      cancel('Cancel order', 'Both sides see it as cancelled and the goods go back into stock.'),
    ],
  },
};

const PATH: { status: OrderStatus; label: string }[] = [
  { status: 'pending', label: 'Ordered' }, { status: 'accepted', label: 'Accepted' },
  { status: 'shipped', label: 'Shipped' }, { status: 'delivered', label: 'Delivered' },
];

@Component({
  selector: 'app-orders',
  imports: [DatePipe, RouterLink, Badge, Icon, NairaPipe, PhotoPipe, Empty, Loading],
  templateUrl: './orders.html',
  styleUrl: './orders.scss',
})
export class Orders {
  private api = inject(Api);
  private dialogs = inject(Dialogs);
  private toasts = inject(Toasts);
  private router = inject(Router);

  /** Filter to start with, from links on the home page. */
  status = input<string>();
  protected role = inject(Auth).user()!.role;
  protected orders = new Loader(this.api.orders);
  protected filter = linkedSignal<Filter>(() => (this.status()! in FILTERS ? (this.status() as Filter) : 'all'));
  protected busy = signal('');

  protected filters = computed(() =>
    (Object.keys(FILTERS) as Filter[])
      .map((key) => ({ key, label: FILTERS[key].label, count: (this.orders.data() ?? []).filter(FILTERS[key].test).length }))
      .filter((f) => f.count || f.key === 'all' || f.key === this.filter())
  );
  protected shown = computed(() => (this.orders.data() ?? []).filter(FILTERS[this.filter()].test));

  protected steps = (order: Order) => NEXT_STEPS[this.role][order.status] ?? [];
  protected canReport = (order: Order) => this.role === 'buyer' && !order.dispute && ['shipped', 'delivered'].includes(order.status);
  protected path = (order: Order) =>
    PATH.map((step) => ({ ...step, at: order.events.find((event) => event.status === step.status)?.createdAt }));

  protected async move(order: Order, step: Step): Promise<void> {
    if (step.confirm && !(await this.dialogs.open({ ...step.confirm, action: step.label, danger: step.to === 'cancelled' }))) return;
    this.save(order, this.api.moveOrder(order.id, step.to), `Order #${order.number} updated`);
  }

  protected async report(order: Order): Promise<void> {
    const reason = await this.dialogs.open({ title: 'Report a problem', text: 'Our team reads this and helps you and the farmer settle it.', ask: 'What went wrong?', action: 'Send report' });
    if (typeof reason === 'string') this.save(order, this.api.reportProblem(order.id, reason), 'Report sent. We will look into it.');
  }

  protected async resolve(order: Order): Promise<void> {
    const text = await this.dialogs.open({ title: 'Resolve this problem', text: 'The buyer and the farmer both see your decision.', ask: 'Decision', action: 'Mark as resolved' });
    if (typeof text === 'string') this.save(order, this.api.resolveProblem(order.id, text), 'Problem resolved');
  }

  protected chat(userId: string): void {
    this.api.openChat(userId).subscribe({
      next: (chat) => this.router.navigate(['/', this.role, 'messages'], { queryParams: { chat: chat.id } }),
      error: this.toasts.error,
    });
  }

  private save(order: Order, request: Observable<Order>, done: string): void {
    this.busy.set(order.id);
    request.subscribe({
      next: (saved) => {
        this.busy.set('');
        this.orders.update((list) => list.map((o) => (o.id === saved.id ? saved : o)));
        this.toasts.show(done);
      },
      error: (err) => {
        this.busy.set('');
        this.toasts.error(err);
        this.orders.load(); // someone else may have moved it
      },
    });
  }
}
