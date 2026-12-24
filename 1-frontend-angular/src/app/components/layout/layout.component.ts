import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <div style="display: flex; height: 100vh; font-family: sans-serif;">
      <!-- Sidebar -->
      <div style="width: 260px; background: #1e293b; color: white; display: flex; flex-direction: column;">
        <div style="padding: 20px; font-size: 18px; font-weight: bold; border-bottom: 1px solid #334155;">
          EMS & HRMS GraphRAG
        </div>
        <nav style="flex: 1; padding: 20px 0;">
          <a routerLink="/dashboard" style="display: block; padding: 12px 20px; color: #cbd5e1; text-decoration: none; font-weight: 500;">Dashboard</a>
          <a routerLink="/employees" style="display: block; padding: 12px 20px; color: #cbd5e1; text-decoration: none; font-weight: 500;">Employees</a>
          <a routerLink="/projects" style="display: block; padding: 12px 20px; color: #cbd5e1; text-decoration: none; font-weight: 500;">Projects</a>
          <a routerLink="/leaves" style="display: block; padding: 12px 20px; color: #cbd5e1; text-decoration: none; font-weight: 500;">Leaves</a>
          <a routerLink="/chat" style="display: block; padding: 12px 20px; color: #cbd5e1; text-decoration: none; font-weight: 500;">AI GraphRAG Chat</a>
        </nav>
        <div style="padding: 20px; border-top: 1px solid #334155;">
          <button (click)="logout()" style="width: 100%; background: #ef4444; color: white; border: none; padding: 10px; border-radius: 4px; cursor: pointer; font-weight: 600;">Logout</button>
        </div>
      </div>

      <!-- Main Content Area -->
      <div style="flex: 1; display: flex; flex-direction: column; background: #f8fafc;">
        <header style="height: 60px; background: white; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; padding: 0 24px;">
          <h3 style="margin: 0; color: #334155;">Enterprise Management Portal</h3>
          <span style="font-size: 14px; color: #64748b;">Connected to API Gateway</span>
        </header>
        <main style="flex: 1; padding: 24px; overflow-y: auto;">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class LayoutComponent {
  constructor(private authService: AuthService, private router: Router) {}

  logout(): void {
    this.authService.logout();
    localStorage.removeItem('hrms_logged_in');
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
