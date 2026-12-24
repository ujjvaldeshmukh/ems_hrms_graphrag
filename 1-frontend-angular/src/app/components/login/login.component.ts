import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="display: flex; justify-content: center; align-items: center; height: 100vh; background: #f0f2f5; font-family: sans-serif;">
      <div style="background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); width: 360px;">
        <h2 style="margin-bottom: 24px; color: #1a1a1a; text-align: center;">EMS & HRMS Portal</h2>
        
        <div *ngIf="errorMessage" style="background: #ffebee; color: #c62828; padding: 10px; border-radius: 4px; margin-bottom: 16px; font-size: 14px;">
          {{ errorMessage }}
        </div>

        <form (ngSubmit)="onSubmit()">
          <div style="margin-bottom: 16px;">
            <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500;">Email Address</label>
            <input type="email" [(ngModel)]="email" name="email" required style="width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 24px;">
            <label style="display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500;">Password</label>
            <input type="password" [(ngModel)]="password" name="password" required style="width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <button type="submit" style="width: 100%; background: #1976d2; color: white; border: none; padding: 12px; border-radius: 4px; font-weight: 600; cursor: pointer; margin-bottom: 12px;">
            Login
          </button>
        </form>

        <button (click)="onDemoAccess()" style="width: 100%; background: #4caf50; color: white; border: none; padding: 12px; border-radius: 4px; font-weight: 600; cursor: pointer;">
          Quick Demo Access
        </button>
      </div>
    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        localStorage.setItem('hrms_logged_in', 'true');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMessage = err.error?.detail || 'Login failed. Try Quick Demo Access.';
      }
    });
  }

  onDemoAccess(): void {
    this.authService.demoLogin();
    localStorage.setItem('hrms_logged_in', 'true');
    this.router.navigate(['/dashboard']);
  }
}
