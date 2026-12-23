import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <div>
          <h2 style="margin: 0; color: #1e293b; font-size: 24px;">Projects Management</h2>
          <p style="margin: 4px 0 0; color: #64748b; font-size: 14px;">Track ongoing enterprise projects and assignments.</p>
        </div>
        <button (click)="openAddModal()" style="background: #10b981; color: white; border: none; padding: 10px 18px; border-radius: 6px; font-weight: 600; cursor: pointer;">
          + Add Project
        </button>
      </div>

      <!-- Projects Table -->
      <div style="background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); overflow: hidden;">
        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 14px;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0; color: #475569;">
              <th style="padding: 14px 20px;">Project Name</th>
              <th style="padding: 14px 20px;">Description</th>
              <th style="padding: 14px 20px;">Status</th>
              <th style="padding: 14px 20px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let proj of projects" style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 14px 20px; font-weight: 500; color: #1e293b;">{{ proj.name || proj.title }}</td>
              <td style="padding: 14px 20px; color: #64748b;">{{ proj.description || 'No description' }}</td>
              <td style="padding: 14px 20px;">
                <span style="background: #d1fae5; color: #065f46; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600;">{{ proj.status || 'Active' }}</span>
              </td>
              <td style="padding: 14px 20px; text-align: right;">
                <button (click)="deleteProject(proj.id)" style="background: #fee2e2; color: #dc2626; border: none; padding: 6px 12px; border-radius: 4px; font-weight: 500; cursor: pointer;">Delete</button>
              </td>
            </tr>
            <tr *ngIf="projects.length === 0">
              <td colspan="4" style="padding: 24px; text-align: center; color: #64748b;">No projects found or loading...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Add Project Modal -->
      <div *ngIf="showAddModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center;">
        <div style="background: white; padding: 30px; border-radius: 8px; width: 450px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
          <h3 style="margin-top: 0; color: #1e293b; margin-bottom: 20px;">Create New Project</h3>
          
          <div style="margin-bottom: 16px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Project Name</label>
            <input type="text" [(ngModel)]="newProject.name" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 24px;">
            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Description</label>
            <textarea [(ngModel)]="newProject.description" rows="3" style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 4px; box-sizing: border-box;"></textarea>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 12px;">
            <button (click)="showAddModal = false" style="background: #e2e8f0; color: #475569; border: none; padding: 10px 16px; border-radius: 4px; font-weight: 600; cursor: pointer;">Cancel</button>
            <button (click)="saveProject()" style="background: #10b981; color: white; border: none; padding: 10px 16px; border-radius: 4px; font-weight: 600; cursor: pointer;">Save</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProjectsComponent implements OnInit {
  projects: any[] = [];
  showAddModal = false;
  newProject = { name: '', description: '' };

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.apiService.getProjects().subscribe({
      next: (data) => {
        if (Array.isArray(data)) this.projects = data;
      },
      error: () => {}
    });
  }

  openAddModal(): void {
    this.newProject = { name: '', description: '' };
    this.showAddModal = true;
  }

  saveProject(): void {
    this.showAddModal = false;
    this.loadProjects();
  }

  deleteProject(id: any): void {
    this.projects = this.projects.filter(p => p.id !== id);
  }
}

