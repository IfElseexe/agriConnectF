import { DatePipe, TitleCasePipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Loader } from '../../core/loader';
import { ManagedUser } from '../../core/models';
import { Badge } from '../../ui/badge';
import { Dialogs } from '../../ui/dialogs';
import { Icon } from '../../ui/icon';
import { Empty, Loading } from '../../ui/state';
import { Toasts } from '../../ui/toasts';

@Component({
  selector: 'app-users',
  imports: [DatePipe, TitleCasePipe, FormsModule, Badge, Icon, Empty, Loading],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>Users</h1><p>Suspended people can't sign in, and their products leave the market.</p></div></div>
      <div class="filters">
        <label class="search"><app-icon name="search" /><input class="input" type="search" placeholder="Search name or email" aria-label="Search" [(ngModel)]="search" /></label>
        <select class="input" aria-label="Role" [(ngModel)]="roleFilter"><option value="">Everyone</option><option value="farmer">Farmers</option><option value="buyer">Buyers</option><option value="admin">Admins</option></select>
      </div>
      @if (users.data()) {
        @if (shown().length) {
          <div class="card table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Role</th><th>State</th><th>Joined</th><th>Status</th><th><span class="muted">Actions</span></th></tr></thead>
              <tbody>
                @for (u of shown(); track u.id) {
                  <tr>
                    <td><strong>{{ u.username }}</strong><br /><small class="muted">{{ u.email }}</small></td>
                    <td>{{ u.role | titlecase }}</td><td>{{ u.state ?? 'Not set' }}</td><td>{{ u.createdAt | date: 'd MMM y' }}</td>
                    <td><app-badge [status]="u.status" /></td>
                    <td>
                      @if (u.id !== me) {
                        <div class="acts">
                          <button class="icon-btn" [attr.aria-label]="'Message ' + u.username" (click)="chat(u)"><app-icon name="chat" /></button>
                          <button class="btn quiet small" (click)="toggle(u)">{{ u.status === 'active' ? 'Suspend' : 'Restore' }}</button>
                          <button class="icon-btn" [attr.aria-label]="'Delete ' + u.username" (click)="remove(u)"><app-icon name="trash" /></button>
                        </div>
                      } @else { <span class="muted">You</span> }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else { <app-empty icon="users" title="Nobody matches" text="Try another name, email or role." /> }
      } @else { <app-loading [error]="users.error()" (retry)="users.load()" /> }
    </div>`,
  styles: '.acts { display: flex; align-items: center; gap: 0.25rem; }',
})
export class Users {
  private api = inject(Api);
  private dialogs = inject(Dialogs);
  private toasts = inject(Toasts);
  private router = inject(Router);

  role = input<string>();
  protected me = inject(Auth).user()?.id;
  protected search = signal('');
  protected roleFilter = linkedSignal(() => this.role() ?? '');
  protected users = new Loader(this.api.users);
  protected shown = computed(() => {
    const words = this.search().trim().toLowerCase();
    return (this.users.data() ?? []).filter(
      (u) => (!this.roleFilter() || u.role === this.roleFilter()) && `${u.username} ${u.email}`.toLowerCase().includes(words)
    );
  });

  protected chat(user: ManagedUser): void {
    this.api.openChat(user.id).subscribe({
      next: (chat) => this.router.navigate(['/admin/messages'], { queryParams: { chat: chat.id } }),
      error: this.toasts.error,
    });
  }

  protected async toggle(user: ManagedUser): Promise<void> {
    const status = user.status === 'active' ? 'suspended' : 'active';
    if (status === 'suspended') {
      const sure = await this.dialogs.open({ title: `Suspend ${user.username}?`, text: 'They are signed out at once. You can restore them later.', action: 'Suspend', danger: true });
      if (!sure) return;
    }
    this.api.setUserStatus(user.id, status).subscribe({
      next: (saved) => this.users.update((list) => list.map((u) => (u.id === saved.id ? saved : u))),
      error: this.toasts.error,
    });
  }

  protected async remove(user: ManagedUser): Promise<void> {
    const sure = await this.dialogs.open({ title: `Delete ${user.username}?`, text: 'Their account, products and chats are removed for good. People with orders can only be suspended.', action: 'Delete', danger: true });
    if (!sure) return;
    this.api.deleteUser(user.id).subscribe({
      next: () => this.users.update((list) => list.filter((u) => u.id !== user.id)),
      error: this.toasts.error,
    });
  }
}
