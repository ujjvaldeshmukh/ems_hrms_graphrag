import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HrApiService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiGatewayUrl}/hr`;

  getEmployees(): Observable<any[]> {
    return this.http.get<any>(`${this.baseUrl}/employees/`).pipe(
      map(res => res?.employees || (Array.isArray(res) ? res : []))
    );
  }

  addEmployee(employeeData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/employees/`, employeeData);
  }

  getProjects(): Observable<any[]> {
    return this.http.get<any>(`${this.baseUrl}/projects/`).pipe(
      map(res => res?.projects || (Array.isArray(res) ? res : []))
    );
  }

  createProject(projectData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/projects/`, projectData);
  }

  getLeaves(): Observable<any[]> {
    return this.http.get<any>(`${this.baseUrl}/leaves/`).pipe(
      map(res => res?.leaves || (Array.isArray(res) ? res : []))
    );
  }
}
