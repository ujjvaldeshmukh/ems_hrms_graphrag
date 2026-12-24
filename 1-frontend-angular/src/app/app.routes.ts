import { inject } from '@angular/core';
import { Routes, Router, CanActivateFn } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { LayoutComponent } from './components/layout/layout.component';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const isLoggedIn = localStorage.getItem('hrms_logged_in') === 'true';
  return isLoggedIn ? true : router.parseUrl('/login');
};

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'employees', loadComponent: () => import('./components/employees/employees.component').then(m => m.EmployeesComponent) },
      { path: 'projects', loadComponent: () => import('./components/projects/projects.component').then(m => m.ProjectsComponent) },
      { path: 'leaves', loadComponent: () => import('./components/leaves/leaves.component').then(m => m.LeavesComponent) },
      { path: 'chat', loadComponent: () => import('./components/chat/chat.component').then(m => m.ChatComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
