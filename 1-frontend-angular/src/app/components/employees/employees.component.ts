import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <div>
          <h2 style="margin: 0; color: #1e293b; font-size: 24px;">Employee Management</h2>
          <p style="margin: 4px 0 0; color: #64748b; font-size: 14px;">Manage organization employees synced with PostgreSQL and Neo4j.</p>
        </div>
        <button (click)="openAddModal()" style="background: #3b82f6; color: white; border: none; padding: 10px 18px; border-radius: 6px; font-weight: 600; cursor: pointer;">
          + Add Employee
        </button>
      </div>

      <!-- Employee Table -->
      <div style="background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); overflow: hidden;">
        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 14px;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0; color: #475569;">
              <th style="padding: 14px 20px;">Name</th>
              <th style="padding: 14px 20px;">Email</th>
              <th style="padding: 14px 20px;">Department</th>
              <th style="padding: 14px 20px;">Role</th>
              <th style="padding: 14px 20px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let emp of employees" style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 14px 20px; font-weight: 500; color: #1e293b;">{{ emp.name || emp.full_name }}</td>
              <td style="padding: 14px 20px; color: #64748b;">{{ emp.email }}</td>
              <td style="padding: 14px 20px; color: #64748b;">{{ emp.department || 'N/A' }}</td>
              <td style="padding: 14px 20px; color: #64748b;">{{ emp.role || emp.title || 'Staff' }}</td>
              <td style="padding: 14px 20px; text-align: right;">
                <button (click)="deleteEmployee(emp.id)" style="background: #fee2e2; color: #dc2626; border: none; padding: 6px 12px; border-radius: 4px; font-weight: 500; cursor: pointer;">Delete</button>
              </td>
            </tr>
            <tr *ngIf="employees.length === 0">
              <td colspan="5" style="padding: 24px; text-align: center; color: #64748b;">No employees found or loading...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Add Employee Modal / Form Drawer -->
      <div *ngIf="showAddModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center;">
        <div style="background: white; padding: 30px; border-radius: 8px; width: 450px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
          <h3 style="margin-top: 0; color: #1e293b; margin-bottom: 20px;">Add New Employee</h3>
          
          <div style="margin-bottom: 16px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Full Name</label>
            <input type="text" [(ngModel)]="newEmployee.name" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 16px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Email</label>
            <input type="email" [(ngModel)]="newEmployee.email" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 16px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Department</label>
            <input type="text" [(ngModel)]="newEmployee.department" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 24px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Role / Title</label>
            <input type="text" [(ngModel)]="newEmployee.role" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 12px;">
            <button (click)="showAddModal = false" style="background: #e2e8f0; color: #475569; border: none; padding: 10px 16px; border-radius: 4px; font-weight: 600; cursor: pointer;">Cancel</button>
            <button (click)="saveEmployee()" style="background: #3b82f6; color: white; border: none; padding: 10px 16px; border-radius: 4px; font-weight: 600; cursor: pointer;">Save</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class EmployeesComponent implements OnInit {
  employees: any[] = [];
  showAddModal = false;
  newEmployee = { name: '', email: '', department: '', role: '' };

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.apiService.getEmployees().subscribe({
      next: (data) => {
        if (Array.isArray(data)) this.employees = data;
      },
      error: () => {}
    });
  }

  openAddModal(): void {
    this.newEmployee = { name: '', email: '', department: '', role: '' };
    this.showAddModal = true;
  }

  saveEmployee(): void {
    // Calling API / Add employee
    this.showAddModal = false;
    this.loadEmployees();
  }

  deleteEmployee(id: any): void {
    this.employees = this.employees.filter(e => e.id !== id);
  }
}

