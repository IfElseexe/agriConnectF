import { Routes } from '@angular/router';
import { only, visitorsOnly } from './core/guards';

const shell = () => import('./layout/shell').then((m) => m.Shell);

/** Pages every role has, each showing that person's own data. */
const shared: Routes = [
  { path: 'orders', title: 'Orders | AgriConnect', loadComponent: () => import('./pages/shared/orders').then((m) => m.Orders) },
  { path: 'messages', title: 'Messages | AgriConnect', loadComponent: () => import('./pages/shared/messages').then((m) => m.Messages) },
  { path: 'account', title: 'Account | AgriConnect', loadComponent: () => import('./pages/shared/account').then((m) => m.Account) },
];

export const routes: Routes = [
  { path: 'sign-in', title: 'Sign in | AgriConnect', canActivate: [visitorsOnly], loadComponent: () => import('./pages/auth/sign-in').then((m) => m.SignIn) },
  { path: 'sign-up', title: 'Create an account | AgriConnect', canActivate: [visitorsOnly], loadComponent: () => import('./pages/auth/sign-up').then((m) => m.SignUp) },
  {
    path: 'farmer',
    loadComponent: shell,
    canActivate: [only('farmer')],
    children: [
      { path: '', title: 'Home | AgriConnect', loadComponent: () => import('./pages/farmer/dashboard').then((m) => m.FarmerDashboard) },
      { path: 'products', title: 'My products | AgriConnect', loadComponent: () => import('./pages/farmer/products').then((m) => m.MyProducts) },
      { path: 'products/new', title: 'New product | AgriConnect', loadComponent: () => import('./pages/farmer/product-form').then((m) => m.ProductForm) },
      { path: 'products/:id', title: 'Edit product | AgriConnect', loadComponent: () => import('./pages/farmer/product-form').then((m) => m.ProductForm) },
      { path: 'prices', title: 'Market prices | AgriConnect', loadComponent: () => import('./pages/farmer/prices').then((m) => m.Prices) },
      ...shared,
      { path: '**', redirectTo: '' },
    ],
  },
  {
    path: 'admin',
    loadComponent: shell,
    canActivate: [only('admin')],
    children: [
      { path: '', title: 'Overview | AgriConnect', loadComponent: () => import('./pages/admin/dashboard').then((m) => m.AdminDashboard) },
      { path: 'products', title: 'Products | AgriConnect', loadComponent: () => import('./pages/admin/products').then((m) => m.AdminProducts) },
      { path: 'users', title: 'Users | AgriConnect', loadComponent: () => import('./pages/admin/users').then((m) => m.Users) },
      { path: 'announcements', title: 'Announcements | AgriConnect', loadComponent: () => import('./pages/admin/announcements').then((m) => m.AdminAnnouncements) },
      ...shared,
      { path: '**', redirectTo: '' },
    ],
  },
  {
    // The shop is open to everyone; only what's under /buyer needs an account
    path: '',
    loadComponent: () => import('./layout/store').then((m) => m.Store),
    children: [
      { path: '', pathMatch: 'full', title: 'AgriConnect: fresh from Nigerian farms', loadComponent: () => import('./pages/shop').then((m) => m.Shop) },
      { path: 'market', title: 'Market | AgriConnect', loadComponent: () => import('./pages/buyer/market').then((m) => m.Market) },
      { path: 'market/:id', title: 'Product | AgriConnect', loadComponent: () => import('./pages/buyer/product').then((m) => m.ProductPage) },
      // Addresses from before the shop was public
      { path: 'buyer', pathMatch: 'full', redirectTo: '/' },
      { path: 'buyer/market', redirectTo: '/market' },
      { path: 'buyer/market/:id', redirectTo: '/market/:id' },
      {
        path: 'buyer',
        canActivate: [only('buyer')],
        children: [
          { path: 'cart', title: 'Cart | AgriConnect', loadComponent: () => import('./pages/buyer/cart').then((m) => m.CartPage) },
          { path: 'activity', title: 'Your activity | AgriConnect', loadComponent: () => import('./pages/buyer/activity').then((m) => m.Activity) },
          ...shared,
        ],
      },
    ],
  },
  { path: '**', redirectTo: '/' },
];
