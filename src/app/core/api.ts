import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Announcement, CartItem, Chat, ChatUpdates, ManagedUser, Message, Order, OrderStatus, PriceGuide, Product,
  ProductOptions, ProductStatus, Stats, User,
} from './models';

export const API_URL = `${environment.backendUrl}/api`;

export interface Session { token: string; user: User }
export type ProductSearch = Partial<Record<'search' | 'category' | 'location' | 'sort', string>>;
export interface Delivery { phone: string; state: string; address: string; note: string }

/** What went wrong, in words the user can act on. */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return "Can't reach AgriConnect. Check your connection and try again.";
    if (typeof err.error?.message === 'string') return err.error.message;
  }
  return 'Something went wrong. Please try again.';
}

/** Every call to the backend, in one place. */
@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  private get = <T>(path: string, params = {}) => this.http.get<T>(API_URL + path, { params });
  private post = <T>(path: string, body: unknown) => this.http.post<T>(API_URL + path, body);
  private patch = <T>(path: string, body: unknown) => this.http.patch<T>(API_URL + path, body);
  private remove = <T = void>(path: string) => this.http.delete<T>(API_URL + path);

  // Account
  signUp = (body: { username: string; email: string; password: string; role: string }) => this.post<Session>('/auth/signup', body);
  logIn = (email: string, password: string) => this.post<Session>('/auth/login', { email, password });
  me = () => this.get<User>('/auth/me');
  updateProfile = (body: Pick<User, 'username' | 'phone' | 'state' | 'address'>) => this.patch<User>('/auth/me', body);
  changePassword = (currentPassword: string, newPassword: string) =>
    this.post<void>('/auth/password', { currentPassword, newPassword });

  // Products
  /** Categories, units, certifications and states. Fetched once. */
  options: Observable<ProductOptions> = this.get<ProductOptions>('/product-options').pipe(shareReplay({ bufferSize: 1, refCount: false }));
  market = (search: ProductSearch = {}) => this.get<Product[]>('/products', search);
  product = (id: string) => this.get<Product>(`/products/${id}`);
  myProducts = () => this.get<Product[]>('/products/mine');
  allProducts = () => this.get<Product[]>('/products/all');
  marketPrices = () => this.get<PriceGuide[]>('/products/prices');
  saveProduct = (form: FormData, id?: string) =>
    id ? this.http.put<Product>(`${API_URL}/products/${id}`, form) : this.post<Product>('/products', form);
  setProductStatus = (id: string, status: Exclude<ProductStatus, 'pending'>) => this.patch<void>(`/products/${id}/status`, { status });
  deleteProduct = (id: string) => this.remove(`/products/${id}`);

  // Cart and orders
  cart = () => this.get<CartItem[]>('/cart');
  setCartItem = (productId: string, quantity: number) => this.http.put<CartItem[]>(`${API_URL}/cart/${productId}`, { quantity });
  removeCartItem = (productId: string) => this.remove<CartItem[]>(`/cart/${productId}`);
  checkout = (delivery: Delivery) => this.post<{ id: string; number: number }[]>('/orders', delivery);
  orders = () => this.get<Order[]>('/orders');
  moveOrder = (id: string, status: OrderStatus) => this.patch<Order>(`/orders/${id}/status`, { status });
  reportProblem = (id: string, reason: string) => this.post<Order>(`/orders/${id}/dispute`, { reason });
  resolveProblem = (id: string, resolution: string) => this.patch<Order>(`/orders/${id}/dispute`, { resolution });

  // Chat
  chats = () => this.get<Chat[]>('/chats');
  openChat = (userId: string) => this.post<Chat>('/chats', { userId });
  /** The conversation, or only what came after a message. */
  chatUpdates = (chatId: string, after?: string) => this.get<ChatUpdates>(`/chats/${chatId}/updates`, after ? { after } : {});
  /** The id is ours to pick, so sending again after a lost answer can't post it twice. */
  sendMessage = (chatId: string, id: string, body: string) => this.post<Message>(`/chats/${chatId}/messages`, { id, body });

  // Everything else
  stats = () => this.get<Stats>('/stats');
  announcements = () => this.get<Announcement[]>('/announcements');
  announce = (body: Pick<Announcement, 'title' | 'body' | 'audience'>) => this.post<Announcement>('/announcements', body);
  deleteAnnouncement = (id: string) => this.remove(`/announcements/${id}`);
  users = () => this.get<ManagedUser[]>('/users');
  setUserStatus = (id: string, status: ManagedUser['status']) => this.patch<ManagedUser>(`/users/${id}/status`, { status });
  deleteUser = (id: string) => this.remove(`/users/${id}`);
}
