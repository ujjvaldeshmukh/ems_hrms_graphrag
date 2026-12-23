import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HrApiService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiGatewayUrl}/hr`;

  getEmployees(): Observable<any> {
    return this.http.get(`${this.baseUrl}/employees/`);
  }

  addEmployee(employeeData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/employees/`, employeeData);
  }

  getProjects(): Observable<any> {
    return this.http.get(`${this.baseUrl}/projects/`);
  }

  createProject(projectData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/projects/`, projectData);
  }
}