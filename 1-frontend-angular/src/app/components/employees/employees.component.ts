import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HrApiService } from '../../core/services/hr-api.service';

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
              <th style="padding: 14px 20px;">Code</th>
              <th style="padding: 14px 20px;">Name</th>
              <th style="padding: 14px 20px;">Email</th>
              <th style="padding: 14px 20px;">Department</th>
              <th style="padding: 14px 20px;">Role</th>
              <th style="padding: 14px 20px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let emp of employees" style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 14px 20px; color: #64748b; font-weight: 600;">{{ emp.emp_code || '-' }}</td>
              <td style="padding: 14px 20px; font-weight: 500; color: #1e293b;">{{ emp.full_name || emp.name }}</td>
              <td style="padding: 14px 20px; color: #64748b;">{{ emp.email }}</td>
              <td style="padding: 14px 20px; color: #64748b;">{{ emp.department || 'N/A' }}</td>
              <td style="padding: 14px 20px; color: #64748b;">{{ emp.role || emp.title || 'Staff' }}</td>
              <td style="padding: 14px 20px; text-align: right; display: flex; justify-content: flex-end; gap: 8px;">
                <button (click)="openEditModal(emp)" style="background: #e0f2fe; color: #0284c7; border: none; padding: 6px 12px; border-radius: 4px; font-weight: 500; cursor: pointer;">Edit</button>
                <button (click)="deleteEmployee(emp.id)" style="background: #fee2e2; color: #dc2626; border: none; padding: 6px 12px; border-radius: 4px; font-weight: 500; cursor: pointer;">Delete</button>
              </td>
            </tr>
            <tr *ngIf="employees.length === 0">
              <td colspan="6" style="padding: 24px; text-align: center; color: #64748b;">No employees found or loading...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Add / Edit Employee Modal -->
      <div *ngIf="showAddModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000;">
        <div style="background: white; padding: 30px; border-radius: 8px; width: 450px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
          <h3 style="margin-top: 0; color: #1e293b; margin-bottom: 20px;">{{ editingId ? 'Edit Employee' : 'Add New Employee' }}</h3>
          
          <div style="margin-bottom: 14px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Employee Code</label>
            <input type="text" [(ngModel)]="newEmployee.emp_code" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 14px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Full Name</label>
            <input type="text" [(ngModel)]="newEmployee.full_name" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 14px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Email</label>
            <input type="email" [(ngModel)]="newEmployee.email" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 14px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Department</label>
            <input type="text" [(ngModel)]="newEmployee.department" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 14px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Role / Title</label>
            <input type="text" [(ngModel)]="newEmployee.role" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 20px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Skills (comma separated)</label>
            <input type="text" [(ngModel)]="skillsInput" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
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
  editingId: any = null;
  skillsInput = 'Python, FastAPI';
  newEmployee = {
    emp_code: '',
    full_name: '',
    email: '',
    department: '',
    role: '',
    experience_years: 2,
    skills: ['Python'],
    status: 'AVAILABLE',
    leave_balance: 15
  };

  constructor(private hrApi: HrApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.hrApi.getEmployees().subscribe({
      next: (data) => {
        this.employees = Array.isArray(data) ? data : [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading employees:', err)
    });
  }

  openAddModal(): void {
    this.editingId = null;
    const nextNum = this.employees.length + 1;
    this.newEmployee = {
      emp_code: `EMP00${nextNum}`,
      full_name: '',
      email: '',
      department: 'Engineering',
      role: '',
      experience_years: 2,
      skills: [],
      status: 'AVAILABLE',
      leave_balance: 15
    };
    this.skillsInput = 'Python, FastAPI';
    this.showAddModal = true;
  }

  openEditModal(emp: any): void {
    this.editingId = emp.id;
    this.newEmployee = {
      emp_code: emp.emp_code || '',
      full_name: emp.full_name || emp.name || '',
      email: emp.email || '',
      department: emp.department || 'Engineering',
      role: emp.role || '',
      experience_years: emp.experience_years ?? 2,
      skills: emp.skills || [],
      status: emp.status || 'AVAILABLE',
      leave_balance: emp.leave_balance ?? 15
    };
    this.skillsInput = Array.isArray(emp.skills) ? emp.skills.join(', ') : (emp.skills || '');
    this.showAddModal = true;
  }

  saveEmployee(): void {
    if (!this.newEmployee.full_name || !this.newEmployee.email) {
      alert('Please enter Full Name and Email.');
      return;
    }

    const payload = {
      ...this.newEmployee,
      skills: this.skillsInput.split(',').map(s => s.trim()).filter(Boolean)
    };

    const request$ = this.editingId
      ? this.hrApi.updateEmployee(this.editingId, payload)
      : this.hrApi.addEmployee(payload);

    request$.subscribe({
      next: () => {
        this.showAddModal = false;
        this.editingId = null;
        this.loadEmployees();
      },
      error: (err) => {
        console.error('Failed to save employee:', err);
        alert('Error saving employee: ' + (err?.error?.detail || err.message));
      }
    });
  }

  deleteEmployee(id: any): void {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    this.hrApi.deleteEmployee(id).subscribe({
      next: () => this.loadEmployees(),
      error: (err) => alert('Delete failed: ' + (err?.error?.detail || err.message))
    });
  }
}
