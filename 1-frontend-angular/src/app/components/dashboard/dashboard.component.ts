import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0; color: #1e293b; font-size: 24px;">Dashboard Overview</h2>
        <p style="margin: 4px 0 0; color: #64748b; font-size: 14px;">Welcome back! Here is the live summary of your enterprise organization.</p>
      </div>

      <!-- Metrics Grid -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-bottom: 32px;">
        <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border-left: 4px solid #3b82f6;">
          <div style="color: #64748b; font-size: 14px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">Total Employees</div>
          <div style="font-size: 32px; font-weight: bold; color: #1e293b; margin-top: 10px;">{{ employeeCount }}</div>
          <div style="font-size: 12px; color: #3b82f6; margin-top: 6px;">Synced with PostgreSQL & Neo4j</div>
        </div>

        <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border-left: 4px solid #10b981;">
          <div style="color: #64748b; font-size: 14px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">Active Projects</div>
          <div style="font-size: 32px; font-weight: bold; color: #1e293b; margin-top: 10px;">{{ projectCount }}</div>
          <div style="font-size: 12px; color: #10b981; margin-top: 6px;">Ongoing HR Initiatives</div>
        </div>

        <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border-left: 4px solid #f59e0b;">
          <div style="color: #64748b; font-size: 14px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">Pending Leaves</div>
          <div style="font-size: 32px; font-weight: bold; color: #1e293b; margin-top: 10px;">{{ leaveCount }}</div>
          <div style="font-size: 12px; color: #f59e0b; margin-top: 6px;">Awaiting Manager Approval</div>
        </div>
      </div>

      <!-- Quick Actions & System Health -->
      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px;">
        <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <h3 style="margin-top: 0; color: #1e293b; font-size: 18px;">GraphRAG Intelligence Status</h3>
          <p style="color: #475569; font-size: 14px; line-height: 1.5;">
            The AI Agent Service is actively connected to the Neo4j knowledge graph and FastAPI microservices. You can query employees, department hierarchies, project assignments, and leave statuses instantly using natural language in the AI Chat tab.
          </p>
        </div>

        <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <h3 style="margin-top: 0; color: #1e293b; font-size: 18px;">Services Health</h3>
          <ul style="padding-left: 20px; color: #475569; font-size: 14px; margin: 0; line-height: 1.8;">
            <li>API Gateway: <span style="color: #10b981; font-weight: 600;">Online</span></li>
            <li>HR Core Service: <span style="color: #10b981; font-weight: 600;">Online</span></li>
            <li>AI Agent Service: <span style="color: #10b981; font-weight: 600;">Online</span></li>
            <li>Neo4j & Postgres: <span style="color: #10b981; font-weight: 600;">Online</span></li>
          </ul>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  employeeCount = 0;
  projectCount = 0;
  leaveCount = 0;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.apiService.getEmployees().subscribe({
      next: (data) => {
        if (Array.isArray(data)) {
          this.employeeCount = data.length;
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error('Employees error:', err)
    });

    this.apiService.getProjects().subscribe({
      next: (data) => {
        if (Array.isArray(data)) {
          this.projectCount = data.length;
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error('Projects error:', err)
    });

    this.apiService.getLeaves().subscribe({
      next: (data) => {
        if (Array.isArray(data)) {
          this.leaveCount = data.length;
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error('Leaves error:', err)
    });
  }
}
