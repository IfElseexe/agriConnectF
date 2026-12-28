import { Order, Role, User } from './core/models';

/** Sample data for the tests. */
export const user = (role: Role) =>
  ({ id: `${role}-1`, username: role, email: `${role}@example.com`, role, phone: null, state: null, address: null }) as User;

export const signInAs = (role: Role) => localStorage.setItem('session', JSON.stringify({ token: 'token-1', user: user(role) }));

export const order = (changes: Partial<Order> = {}) =>
  ({
    id: 'o1', number: 1001, status: 'pending', total: 2400, phone: '0800', state: 'Oyo', address: '12 Market Road', note: null,
    buyerId: 'buyer-1', buyerName: 'Ada', farmerId: 'farmer-1', farmerName: 'Green Valley', createdAt: '2026-01-02T10:00:00Z',
    items: [{ productId: 'p1', name: 'Tomatoes', price: 1200, unit: 'kg', quantity: 2, imageId: null }],
    events: [{ status: 'pending', createdAt: '2026-01-02T10:00:00Z' }], dispute: null, ...changes,
  }) as Order;
