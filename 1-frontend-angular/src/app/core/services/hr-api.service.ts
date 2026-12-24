import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HrApiService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8000/api/v1/hr';

  private extractList(res: any, key: string): any[] {
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res[key])) return res[key];
    if (res && Array.isArray(res.data)) return res.data;
    return [];
  }

  getEmployees(): Observable<any[]> {
    return this.http.get<any>(`${this.baseUrl}/employees/`).pipe(
      map(res => this.extractList(res, 'employees'))
    );
  }

  addEmployee(employeeData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/employees/`, employeeData);
  }

  updateEmployee(id: number | string, employeeData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/employees/${id}`, employeeData);
  }

  deleteEmployee(id: number | string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/employees/${id}`);
  }

  getProjects(): Observable<any[]> {
    return this.http.get<any>(`${this.baseUrl}/projects/`).pipe(
      map(res => this.extractList(res, 'projects'))
    );
  }

  createProject(projectData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/projects/`, projectData);
  }

  updateProject(id: number | string, projectData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/projects/${id}`, projectData);
  }

  deleteProject(id: number | string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/projects/${id}`);
  }

  getLeaves(): Observable<any[]> {
    return this.http.get<any>(`${this.baseUrl}/leaves/`).pipe(
      map(res => this.extractList(res, 'leaves'))
    );
  }

  createLeave(leaveData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/leaves/`, leaveData);
  }

  approveLeave(id: number | string): Observable<any> {
    return this.http.put(`${this.baseUrl}/leaves/${id}/approve`, {});
  }

  deleteLeave(id: number | string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/leaves/${id}`);
  }
}
