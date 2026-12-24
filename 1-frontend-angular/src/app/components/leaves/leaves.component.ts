import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HrApiService } from '../../core/services/hr-api.service';

@Component({
  selector: 'app-leaves',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <div>
          <h2 style="margin: 0; color: #1e293b; font-size: 24px;">Leave Requests Management</h2>
          <p style="margin: 4px 0 0; color: #64748b; font-size: 14px;">Review and manage employee leave requests.</p>
        </div>
        <button (click)="openRequestModal()" style="background: #f59e0b; color: white; border: none; padding: 10px 18px; border-radius: 6px; font-weight: 600; cursor: pointer;">
          + Request Leave
        </button>
      </div>

      <!-- Leaves Table -->
      <div style="background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); overflow: hidden;">
        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 14px;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0; color: #475569;">
              <th style="padding: 14px 20px;">Employee</th>
              <th style="padding: 14px 20px;">Dates</th>
              <th style="padding: 14px 20px;">Reason</th>
              <th style="padding: 14px 20px;">Status</th>
              <th style="padding: 14px 20px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let leave of leaves" style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 14px 20px; font-weight: 500; color: #1e293b;">{{ leave.full_name || leave.emp_code }} ({{ leave.emp_code }})</td>
              <td style="padding: 14px 20px; color: #64748b;">{{ leave.start_date }} to {{ leave.end_date }}</td>
              <td style="padding: 14px 20px; color: #64748b;">{{ leave.reason }}</td>
              <td style="padding: 14px 20px;">
                <span style="background: #d1fae5; color: #065f46; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600;">{{ leave.status || 'APPROVED' }}</span>
              </td>
              <td style="padding: 14px 20px; text-align: right;">
                <button *ngIf="leave.status !== 'APPROVED'" (click)="approveLeave(leave.id)" style="background: #d1fae5; color: #065f46; border: none; padding: 6px 12px; border-radius: 4px; font-weight: 500; cursor: pointer; margin-right: 8px;">Approve</button>
                <button (click)="deleteLeave(leave.id)" style="background: #fee2e2; color: #dc2626; border: none; padding: 6px 12px; border-radius: 4px; font-weight: 500; cursor: pointer;">Delete</button>
              </td>
            </tr>
            <tr *ngIf="leaves.length === 0">
              <td colspan="5" style="padding: 24px; text-align: center; color: #64748b;">No leave requests found yet. Click "+ Request Leave" to add one.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Request Leave Modal -->
      <div *ngIf="showRequestModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000;">
        <div style="background: white; padding: 30px; border-radius: 8px; width: 450px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
          <h3 style="margin-top: 0; color: #1e293b; margin-bottom: 20px;">Submit Leave Request</h3>
          
          <div style="margin-bottom: 14px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Select Employee</label>
            <select [(ngModel)]="newLeave.emp_code" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;">
              <option *ngFor="let emp of employees" [value]="emp.emp_code">{{ emp.full_name }} ({{ emp.emp_code }}) — Balance: {{ emp.leave_balance }}d</option>
            </select>
          </div>

          <div style="display: flex; gap: 12px; margin-bottom: 14px;">
            <div style="flex: 1;">
              <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Start Date</label>
              <input type="date" [(ngModel)]="newLeave.start_date" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
            </div>
            <div style="flex: 1;">
              <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">End Date</label>
              <input type="date" [(ngModel)]="newLeave.end_date" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
            </div>
          </div>

          <div style="margin-bottom: 20px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Reason</label>
            <input type="text" [(ngModel)]="newLeave.reason" placeholder="Personal / Medical / Vacation" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 12px;">
            <button (click)="showRequestModal = false" style="background: #e2e8f0; color: #475569; border: none; padding: 10px 16px; border-radius: 4px; font-weight: 600; cursor: pointer;">Cancel</button>
            <button (click)="saveLeave()" style="background: #f59e0b; color: white; border: none; padding: 10px 16px; border-radius: 4px; font-weight: 600; cursor: pointer;">Submit</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LeavesComponent implements OnInit {
  leaves: any[] = [];
  employees: any[] = [];
  showRequestModal = false;
  newLeave = {
    emp_code: 'EMP001',
    start_date: '2026-12-26',
    end_date: '2026-12-28',
    reason: ''
  };

  constructor(private hrApi: HrApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadEmployees();
    this.loadLeaves();
  }

  loadEmployees(): void {
    this.hrApi.getEmployees().subscribe({
      next: (data) => {
        this.employees = Array.isArray(data) ? data : [];
        if (this.employees.length > 0) {
          this.newLeave.emp_code = this.employees[0].emp_code;
        }
        this.cdr.detectChanges();
      }
    });
  }

  loadLeaves(): void {
    this.hrApi.getLeaves().subscribe({
      next: (data) => {
        this.leaves = Array.isArray(data) ? data : [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading leaves:', err)
    });
  }

  openRequestModal(): void {
    this.newLeave = {
      emp_code: this.employees.length > 0 ? this.employees[0].emp_code : 'EMP001',
      start_date: '2026-12-26',
      end_date: '2026-12-28',
      reason: ''
    };
    this.showRequestModal = true;
  }

  saveLeave(): void {
    if (!this.newLeave.reason) {
      alert('Please enter a reason for leave.');
      return;
    }

    this.hrApi.createLeave(this.newLeave).subscribe({
      next: () => {
        this.showRequestModal = false;
        this.loadLeaves();
        this.loadEmployees();
      },
      error: (err) => {
        console.error('Failed to submit leave:', err);
        alert('Error submitting leave: ' + (err?.error?.detail || err.message));
      }
    });
  }

  approveLeave(id: any): void {
    this.hrApi.approveLeave(id).subscribe({
      next: () => this.loadLeaves(),
      error: (err) => alert('Approve failed: ' + (err?.error?.detail || err.message))
    });
  }

  deleteLeave(id: any): void {
    if (!confirm('Delete this leave request?')) return;
    this.hrApi.deleteLeave(id).subscribe({
      next: () => this.loadLeaves(),
      error: (err) => alert('Delete failed: ' + (err?.error?.detail || err.message))
    });
  }
}
