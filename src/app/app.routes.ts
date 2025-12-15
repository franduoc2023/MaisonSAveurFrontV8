import { Routes } from '@angular/router';
import { MsalRedirectComponent } from '@azure/msal-angular';

import { authGuard } from './auth/auth.guard';
import { adminGuard } from './auth/admin.guard';
import { sellerGuard } from './auth/seller.guard';

export const routes: Routes = [

  // =========================
  // AUTH / ROOT
  // =========================
  {
    path: 'auth',
    component: MsalRedirectComponent,
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },

  // =========================
  // PUBLIC PAGES
  // =========================
  {
    path: 'home',
    loadComponent: () =>
      import('./home/home.page').then(m => m.HomePage),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.page').then(m => m.LoginPage),
  },
  {
    path: 'catalog',
    loadComponent: () =>
      import('./catalog/catalog.page').then(m => m.CatalogPage),
  },
  {
    path: 'aboutus',
    loadComponent: () =>
      import('./aboutus/aboutus.page').then(m => m.AboutusPage),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./contact/contact.page').then(m => m.ContactPage),
  },
  {
    path: 'ai-pairings',
    loadComponent: () =>
      import('./ai-pairings/ai-pairings.page').then(m => m.AiPairingsPage),
  },

  // =========================
  // USER (AUTH REQUIRED)
  // =========================
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./profile/profile.page').then(m => m.ProfilePage),
  },
  {
    path: 'wishlist',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./wishlist/wishlist.page').then(m => m.WishlistPage),
  },
  {
    path: 'ai-history',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./ai-history/ai-history.page').then(m => m.AiHistoryPage),
  },

  // =========================
  // ADMIN (AUTH + ADMIN)
  // =========================
  {
    path: 'admin-dashboard',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./admin/admin-dashboard/admin-dashboard.page')
        .then(m => m.AdminDashboardPage),
  },
  {
    path: 'cms-home',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./admin/cms-home/cms-home.page')
        .then(m => m.CmsHomePage),
  },
  {
    path: 'admin-products',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./admin/admin-products/admin-products.page')
        .then(m => m.AdminProductsPage),
  },
  {
    path: 'admin-users',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./admin/admin-users/admin-users.page')
        .then(m => m.AdminUsersPage),
  },

  // =========================
  // ADMIN – WINE FORMS
  // =========================
  {
    path: 'admin-products/wine/new',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./admin/admin-wine-form/admin-wine-form.page')
        .then(m => m.AdminWineFormPage),
  },
  {
    path: 'admin-products/wine/:id',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./admin/admin-wine-form/admin-wine-form.page')
        .then(m => m.AdminWineFormPage),
  },

  // =========================
  // ADMIN – CHEESE FORMS
  // =========================
  {
    path: 'admin-products/cheese/new',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./admin/admin-cheese-form/admin-cheese-form.page')
        .then(m => m.AdminCheeseFormPage),
  },
  {
    path: 'admin-products/cheese/:id',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./admin/admin-cheese-form/admin-cheese-form.page')
        .then(m => m.AdminCheeseFormPage),
  },

    // =========================
  // SELLER
  // =========================
  {
    path: 'seller-dashboard',
    canActivate: [authGuard, sellerGuard],
    loadComponent: () => import('./seller/seller-dashboard/seller-dashboard.page').then( m => m.SellerDashboardPage)
  },
  {
    path: 'seller-products',
    canActivate: [authGuard, sellerGuard],
    loadComponent: () => import('./seller/seller-products/seller-products.page').then( m => m.SellerProductsPage)
  },
  {
    path: 'seller-product/:type/:id',
    canActivate: [authGuard, sellerGuard],
    loadComponent: () =>
      import('./seller/seller-product/seller-product.page')
        .then(m => m.SellerProductPage)
  },
  {
    path: 'seller-analytics',
    canActivate: [authGuard, sellerGuard],
    loadComponent: () => import('./seller/seller-analytics/seller-analytics.page').then( m => m.SellerAnalyticsPage)
  },


];
