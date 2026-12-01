import { Routes } from '@angular/router';
import { Register } from './components/register/register';
import { Login } from './components/login/login';
import { Notes } from './components/notes/notes';
import { AuthGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'notes', component: Notes, canActivate: [AuthGuard] },
  {
    path: 'profile',
    loadComponent: () => import('./components/profile/profile').then((module) => module.Profile),
    canActivate: [AuthGuard],
  },
  {
    path: 'admin/users',
    loadComponent: () => import('./components/admin-users/admin-users').then((module) => module.AdminUsers),
    canActivate: [AuthGuard],
  },
];
