import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage) },
  { path: 'home', canActivate: [authGuard], loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage) },
  { path: 'clients', canActivate: [authGuard], loadComponent: () => import('./pages/clients/clients.page').then(m => m.ClientsPage) },
  { path: 'inventory', canActivate: [authGuard], loadComponent: () => import('./pages/inventory/inventory.page').then(m => m.InventoryPage) },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' }
];
